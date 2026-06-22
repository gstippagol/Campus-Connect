import { useEffect, useState } from 'react';
import axios from 'axios';

const adminApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
adminApi.interceptors.request.use((c) => { c.headers.Authorization = `Bearer ${localStorage.getItem('adminToken')}`; return c; });

const AdminItems = () => {
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [tab, setTab] = useState('lost');

  useEffect(() => {
    adminApi.get('/admin/lost-items').then(({ data }) => setLostItems(data.items)).catch(console.error);
    adminApi.get('/admin/found-items').then(({ data }) => setFoundItems(data.items)).catch(console.error);
  }, []);

  const items = tab === 'lost' ? lostItems : foundItems;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Item Management</h1>
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('lost')} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === 'lost' ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-dark-card'}`}>Lost Items</button>
        <button onClick={() => setTab('found')} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === 'found' ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-dark-card'}`}>Found Items</button>
      </div>
      <div className="bg-white dark:bg-dark-card rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-dark-bg">
            <tr>
              <th className="text-left p-4">Item</th>
              <th className="text-left p-4">User</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Date</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id} className="border-t border-gray-100 dark:border-dark-border">
                <td className="p-4">{item.itemName || item.publicDescription?.substring(0, 40)}</td>
                <td className="p-4">{item.user?.name}</td>
                <td className="p-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                    item.status === 'active' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                    : item.status === 'claimed' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
                  }`}>
                    {item.status}
                  </span>
                </td>
                <td className="p-4">{new Date(item.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminItems;
