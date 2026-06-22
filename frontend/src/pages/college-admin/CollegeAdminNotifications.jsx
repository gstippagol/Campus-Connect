import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { HiBell } from 'react-icons/hi';

const collegeApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
collegeApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('collegeAdminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const CollegeAdminNotifications = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const sendAnnouncement = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await collegeApi.post('/colleges/admin/announcements', { title, message });
      toast.success(data.message || 'Announcement sent');
      setTitle('');
      setMessage('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send announcement');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <HiBell className="w-6 h-6 text-indigo-500" /> Notifications
        </h1>
        <p className="text-gray-500 text-sm mt-1">Send announcements to all students in your college</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 max-w-2xl">
        <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">New Announcement</h3>
        <form onSubmit={sendAnnouncement} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. Lost Items Drive Next Week"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              rows={4}
              placeholder="Message to all students..."
              required
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors disabled:opacity-60"
          >
            {sending ? 'Sending...' : 'Send to All Students'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CollegeAdminNotifications;
