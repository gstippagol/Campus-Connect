import Notification from '../models/Notification.js';
import { sendNotificationEmail } from '../utils/emailService.js';
import User from '../models/User.js';

export const createNotification = async ({ recipientId, senderId, type, title, message, link, metadata, io }) => {
  const notification = await Notification.create({
    recipient: recipientId,
    sender: senderId,
    type,
    title,
    message,
    link,
    metadata,
  });

  if (io) {
    io.to(`user:${recipientId}`).emit('notification', notification);
  }

  const user = await User.findById(recipientId);
  if (user?.notificationPreferences?.email) {
    await sendNotificationEmail(user, title, message);
  }

  return notification;
};

export const markAsRead = async (notificationId, userId) => {
  return Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true },
    { new: true }
  );
};

export const markAllAsRead = async (userId) => {
  return Notification.updateMany({ recipient: userId, isRead: false }, { isRead: true });
};

export const getUnreadCount = async (userId) => {
  return Notification.countDocuments({ recipient: userId, isRead: false });
};
