import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

const ClaimPage = () => {
  const { foundItemId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [claimError, setClaimError] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const startClaim = async () => {
      try {
        const { data } = await api.post('/claims', { foundItemId });
        setSession(data.session);
        setMessages([{ role: 'ai', content: data.session.firstQuestion }]);
      } catch (err) {
        // Show error inline — do NOT navigate away (causes toast on wrong page)
        const msg = err.response?.data?.message || 'Failed to start claim';
        setClaimError(msg);
      }
    };
    startClaim();
  }, [foundItemId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!answer.trim() || loading) return;
    setLoading(true);

    const userMsg = { role: 'user', content: answer };
    setMessages((prev) => [...prev, userMsg]);
    setAnswer('');

    try {
      const { data } = await api.post(`/claims/session/${session._id}/answer`, { answer });
      if (data.completed) {
        setResult(data);
        setMessages((prev) => [...prev, { role: 'ai', content: data.message }]);
        if (data.result === 'approved') {
          toast.success('Ownership verified! Chat unlocked.');
        } else {
          toast.error('Verification failed.');
        }
      } else {
        setMessages((prev) => [...prev, { role: 'ai', content: data.message }]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification error');
    }
    setLoading(false);
  };

  // Show inline error card if claim couldn't be started
  if (claimError) {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">AI Ownership Verification</h1>
        <div className="card p-8 text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold mb-2 text-red-500">Cannot Start Claim</h2>
          <p className="text-gray-500 mb-6">{claimError}</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate(-1)} className="btn-secondary px-6">
              ← Go Back
            </button>
            <button onClick={() => navigate('/feed')} className="btn-primary px-6">
              Browse Feed
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">AI Ownership Verification</h1>
      <p className="text-gray-500 text-sm mb-6">Answer questions to verify you own this item</p>

      <div className="card p-6 min-h-[400px] flex flex-col">
        <div className="flex-1 space-y-4 mb-4 overflow-y-auto max-h-[400px]">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'ai' && (
                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-sm flex-shrink-0">🤖</div>
              )}
              <div className={`rounded-2xl p-3 text-sm max-w-[80%] ${
                msg.role === 'user'
                  ? 'bg-primary-600 text-white rounded-tr-none'
                  : 'bg-gray-100 dark:bg-dark-bg rounded-tl-none'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {result && (
            <div className={`p-4 rounded-xl text-center ${result.result === 'approved' ? 'bg-green-50 dark:bg-green-900/20 border border-green-200' : 'bg-red-50 dark:bg-red-900/20 border border-red-200'}`}>
              <div className="text-2xl mb-1">{result.result === 'approved' ? '✅' : '❌'}</div>
              <p className="font-semibold">{result.result === 'approved' ? 'Ownership Verified' : 'Verification Failed'}</p>
              <p className="text-sm mt-1">Confidence: {result.confidenceScore}%</p>
              {result.result === 'approved' && (
                <button onClick={() => navigate('/chat')} className="btn-primary mt-3 text-sm">Go to Messages</button>
              )}
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {!result && (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="input-field flex-1"
              placeholder="Type your answer..."
              disabled={loading}
            />
            <button type="submit" disabled={loading || !answer.trim()} className="btn-primary px-6">
              {loading ? '...' : 'Send'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ClaimPage;
