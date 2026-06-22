import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import Claim from '../models/Claim.js';
import { uploadToCloudinary } from '../middleware/upload.js';
import { createNotification } from '../services/notificationService.js';

export const getChats = async (req, res) => {
  try {
    const chats = await Chat.find({ participants: req.user._id, isActive: true })
      .populate('participants', 'name avatar isOnline')
      .populate('lastMessage')
      .populate('foundItem', 'publicDescription publicImage')
      .sort({ updatedAt: -1 });
    res.json({ success: true, chats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getChat = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id)
      .populate('participants', 'name avatar isOnline')
      .populate('foundItem', 'publicDescription publicImage');

    if (!chat) return res.status(404).json({ success: false, message: 'Chat not found' });
    if (!chat.participants.some((p) => p._id.toString() === req.user._id.toString())) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const claim = await Claim.findOne({ _id: chat.claim });
    if (!claim?.chatUnlocked) {
      return res.status(403).json({ success: false, message: 'Chat is locked until verification is complete' });
    }

    const messages = await Message.find({ chat: chat._id, isDeleted: false })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 });

    await Message.updateMany(
      { chat: chat._id, sender: { $ne: req.user._id }, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );

    res.json({ success: true, chat, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id);
    if (!chat) return res.status(404).json({ success: false, message: 'Chat not found' });
    if (!chat.participants.some((p) => p.toString() === req.user._id.toString())) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const claim = await Claim.findById(chat.claim);
    if (!claim?.chatUnlocked) {
      return res.status(403).json({ success: false, message: 'Chat is locked' });
    }

    const attachments = [];
    if (req.files?.length) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'campus-connect/chat');
        attachments.push({
          url: result.secure_url,
          publicId: result.public_id,
          type: file.mimetype.startsWith('image/') ? 'image' : 'file',
          name: file.originalname,
        });
      }
    }

    const message = await Message.create({
      chat: chat._id,
      sender: req.user._id,
      content: req.body.content || '',
      attachments,
      readBy: [req.user._id],
    });

    chat.lastMessage = message._id;
    await chat.save();

    const populatedMessage = await Message.findById(message._id).populate('sender', 'name avatar');

    const recipientId = chat.participants.find((p) => p.toString() !== req.user._id.toString());
    await createNotification({
      recipientId,
      senderId: req.user._id,
      type: 'message',
      title: 'New Message',
      message: req.body.content || 'Sent an attachment',
      link: `/chat/${chat._id}`,
      io: req.io,
    });

    if (req.io) {
      req.io.to(`chat:${chat._id}`).emit('new_message', populatedMessage);
    }

    res.status(201).json({ success: true, message: populatedMessage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
