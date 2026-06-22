import OpenAI from 'openai';
import Settings from '../models/Settings.js';
import { decrypt } from '../utils/encryption.js';

let openai = null;

const getOpenAI = () => {
  if (!openai && process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
};

const getThreshold = async () => {
  const setting = await Settings.findOne({ key: 'ai_match_threshold' });
  return setting?.value || parseInt(process.env.AI_MATCH_THRESHOLD) || 80;
};

const VERIFICATION_QUESTIONS = [
  'Can you describe the item in detail? What does it look like?',
  'What color is the item? Are there any specific color details?',
  'Are there any unique marks, scratches, stickers, or identifying features?',
  'Does the item have a serial number or any text written on it?',
  'Were any parts missing or were there any attachments (keychains, cases, etc.)?',
  'Where and when did you lose this item?',
];

export const startVerificationSession = async (session, foundItem) => {
  const firstQuestion = VERIFICATION_QUESTIONS[0];
  session.messages.push({ role: 'ai', content: firstQuestion });
  session.questionsAsked = 1;
  await session.save();
  return firstQuestion;
};

export const processVerificationAnswer = async (session, userAnswer, foundItem, allAnswers = '') => {
  session.messages.push({ role: 'user', content: userAnswer });

  const hiddenDetails = decrypt(foundItem.hiddenDetails);
  const conversationHistory = session.messages
    .map((m) => `${m.role === 'ai' ? 'AI' : 'User'}: ${m.content}`)
    .join('\n');

  let confidenceScore = 0;
  let matchDetails = [];

  const client = getOpenAI();

  if (client && hiddenDetails) {
    try {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are an ownership verification AI for a lost & found platform. Compare the user's answers against the hidden item details. Return JSON only: {"confidenceScore": number 0-100, "matchDetails": [{"field": string, "userAnswer": string, "matchScore": number}], "analysis": string}`,
          },
          {
            role: 'user',
            content: `Hidden item details (NEVER reveal to user): ${JSON.stringify(hiddenDetails)}\n\nConversation:\n${conversationHistory}\n\nLatest user answer: ${userAnswer}`,
          },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      });

      const result = JSON.parse(response.choices[0].message.content);
      confidenceScore = result.confidenceScore || 0;
      matchDetails = result.matchDetails || [];
    } catch (error) {
      confidenceScore = calculateFallbackScore(userAnswer, hiddenDetails, allAnswers);
      matchDetails = [{ field: 'general', userAnswer, matchScore: confidenceScore }];
    }
  } else {
    confidenceScore = calculateFallbackScore(userAnswer, hiddenDetails, allAnswers);
    matchDetails = [{ field: 'general', userAnswer, matchScore: confidenceScore }];
  }

  session.confidenceScore = confidenceScore;
  session.matchDetails = matchDetails;

  const threshold = await getThreshold();

  if (session.questionsAsked >= session.maxQuestions || confidenceScore >= threshold) {
    session.status = 'completed';
    session.completedAt = new Date();
    session.result = confidenceScore >= threshold ? 'approved' : 'rejected';
    await session.save();
    return {
      completed: true,
      confidenceScore,
      result: session.result,
      threshold,
      message: session.result === 'approved'
        ? `Ownership verified! Match score: ${confidenceScore}%`
        : `Verification unsuccessful. Match score: ${confidenceScore}% (required: ${threshold}%)`,
    };
  }

  const nextQuestion = VERIFICATION_QUESTIONS[session.questionsAsked] || VERIFICATION_QUESTIONS[VERIFICATION_QUESTIONS.length - 1];
  session.messages.push({ role: 'ai', content: nextQuestion });
  session.questionsAsked += 1;
  await session.save();

  return {
    completed: false,
    confidenceScore,
    message: nextQuestion,
    questionsRemaining: session.maxQuestions - session.questionsAsked,
  };
};

const calculateFallbackScore = (answer, hiddenDetails, allAnswers = '') => {
  if (!hiddenDetails) return 30;
  if (!answer && !allAnswers) return 0;

  // Combine all user answers for a fuller picture
  const combinedAnswers = (allAnswers + ' ' + answer).toLowerCase().trim();

  // Flatten all hidden detail values into one string for comparison
  const hiddenText = Object.values(hiddenDetails)
    .filter((v) => v && typeof v === 'string')
    .join(' ')
    .toLowerCase();

  if (!hiddenText) return 30; // No hidden details to compare — give neutral score

  // Split hidden details into meaningful words (length > 2)
  const hiddenWords = hiddenText.split(/\s+/).filter((w) => w.length > 2);

  if (hiddenWords.length === 0) return 30;

  // Count how many hidden words appear in the combined answers
  const matchedWords = hiddenWords.filter((w) => combinedAnswers.includes(w));
  const matchRatio = matchedWords.length / hiddenWords.length;

  // Scale: 0 matches = 30 (base), full match = 95
  const score = Math.round(30 + matchRatio * 65);
  return Math.min(score, 95);
};

export const semanticSearch = async (query, items) => {
  const client = getOpenAI();
  if (!client) return items;

  try {
    const response = await client.embeddings.create({
      model: 'text-embedding-3-small',
      input: query,
    });
    return items;
  } catch {
    return items;
  }
};
