import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const adminApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
adminApi.interceptors.request.use((c) => { c.headers.Authorization = `Bearer ${localStorage.getItem('adminToken')}`; return c; });

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  const fetchUsers = () => {
    adminApi.get('/admin/users', { params: { search } }).then(({ data }) => setUsers(data.users)).catch(console.error);
  };

  useEffect(() => { fetchUsers(); }, [search]);

  const updateStatus = async (id, status) => {
    await adminApi.patch(`/admin/users/${id}/status`, { status });
    toast.success(`User ${status}`);
    fetchUsers();
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this user? This cannot be undone.')) return;
    try {
      await adminApi.delete(`/admin/users/${id}`);
      toast.success('User permanently deleted');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">User Management</h1>
      <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field max-w-md mb-6" placeholder="Search users..." />
      <div className="bg-white dark:bg-dark-card rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-dark-bg">
              <tr>
                <th className="text-left p-4">Name</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">College</th>
                <th className="text-left p-4">Approval</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-t border-gray-100 dark:border-dark-border">
                  <td className="p-4">{user.name}</td>
                  <td className="p-4">{user.email}</td>
                  <td className="p-4"><span className="text-xs text-gray-500">{user.college?.name || '—'}</span></td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs capitalize ${
                      user.collegeApprovalStatus === 'approved' ? 'bg-green-100 text-green-700' : 
                      user.collegeApprovalStatus === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {user.collegeApprovalStatus || 'pending'}
                    </span>
                  </td>
                  <td className="p-4"><span className={`px-2 py-0.5 rounded-full text-xs capitalize ${user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{user.status}</span></td>
                  <td className="p-4 flex gap-2">
                    {user.status === 'active' && <button onClick={() => updateStatus(user._id, 'suspended')} className="text-xs text-yellow-600 hover:underline">Suspend</button>}
                    {user.status !== 'banned' && <button onClick={() => updateStatus(user._id, 'banned')} className="text-xs text-red-600 hover:underline">Ban</button>}
                    {user.status !== 'active' && <button onClick={() => updateStatus(user._id, 'active')} className="text-xs text-green-600 hover:underline">Restore</button>}
                    <button onClick={() => deleteUser(user._id)} className="text-xs text-red-600 hover:underline font-semibold ml-2">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
