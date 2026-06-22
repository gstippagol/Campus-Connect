import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const adminApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
adminApi.interceptors.request.use((c) => { c.headers.Authorization = `Bearer ${localStorage.getItem('adminToken')}`; return c; });

const AdminNotifications = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const sendAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const { data } = await adminApi.post('/admin/announcements', { title, message });
      toast.success(data.message);
      setTitle('');
      setMessage('');
    } catch (err) {
      toast.error('Failed to send');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Notification Center</h1>
      <div className="bg-white dark:bg-dark-card rounded-xl p-6 shadow-sm max-w-2xl">
        <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Send Campus Announcement</h3>
        <form onSubmit={sendAnnouncement} className="space-y-4">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" placeholder="Announcement title" required />
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} className="input-field" rows={4} placeholder="Message to all users..." required />
          <button type="submit" className="btn-primary">Send to All Users</button>
        </form>
      </div>
    </div>
  );
};

export default AdminNotifications;
