import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setNotifications, markRead, markAllRead } from '../store/slices/notificationSlice';
import api from '../services/api';

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { items, unreadCount } = useSelector((state) => state.notifications);

  useEffect(() => {
    api.get('/notifications').then(({ data }) => {
      dispatch(setNotifications({ notifications: data.notifications, unreadCount: data.unreadCount }));
    }).catch(console.error);
  }, [dispatch]);

  const handleRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    dispatch(markRead(id));
  };

  const handleReadAll = async () => {
    await api.put('/notifications/read-all');
    dispatch(markAllRead());
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Notifications {unreadCount > 0 && <span className="text-sm bg-red-500 text-white px-2 py-0.5 rounded-full ml-2">{unreadCount}</span>}</h1>
        {unreadCount > 0 && <button onClick={handleReadAll} className="text-sm text-primary-600 hover:underline">Mark all read</button>}
      </div>
      <div className="space-y-2">
        {items.map((notif) => (
          <div
            key={notif._id}
            onClick={() => !notif.isRead && handleRead(notif._id)}
            className={`card p-4 cursor-pointer transition-colors ${!notif.isRead ? 'border-primary-200 bg-primary-50/50 dark:bg-primary-900/10' : ''}`}
          >
            <div className="flex items-start gap-3">
              <div className="text-xl">{notif.type === 'claim_approved' ? '✅' : notif.type === 'message' ? '💬' : '🔔'}</div>
              <div>
                <h3 className="font-medium text-sm">{notif.title}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{notif.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(notif.createdAt).toLocaleString()}</p>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-center text-gray-500 py-12">No notifications</p>}
      </div>
    </div>
  );
};

export default NotificationsPage;
