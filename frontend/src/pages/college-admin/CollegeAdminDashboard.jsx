import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { HiUsers, HiDocumentSearch, HiSearch, HiExclamation, HiCheckCircle, HiClock } from 'react-icons/hi';
import { Link } from 'react-router-dom';

const collegeApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
collegeApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('collegeAdminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const StatCard = ({ icon: Icon, label, value, color, bg }) => (
  <div className={`rounded-2xl p-6 ${bg} flex items-center gap-4`}>
    <div className={`w-12 h-12 rounded-xl ${color} bg-white/20 flex items-center justify-center`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <p className="text-3xl font-bold text-white">{value ?? '—'}</p>
      <p className="text-sm text-white/70">{label}</p>
    </div>
  </div>
);

const CollegeAdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const college = JSON.parse(localStorage.getItem('collegeData') || '{}');

  useEffect(() => {
    collegeApi.get('/colleges/admin/dashboard')
      .then(({ data }) => setData(data))
      .catch((err) => {
        const msg = err.response?.data?.message || 'Failed to load dashboard';
        if (err.response?.status === 401) {
          localStorage.removeItem('collegeAdminToken');
          window.location.href = '/college-admin/login';
        } else {
          toast.error(msg);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { stats, recentStudents, recentLostItems, recentFoundItems } = data;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {college.name || 'College'} — Dashboard
        </h1>
        <p className="text-gray-500 text-sm mt-1">Overview of your institution's lost & found activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        <StatCard icon={HiUsers} label="Total Students" value={stats.totalStudents} bg="bg-gradient-to-br from-indigo-500 to-indigo-700" color="text-indigo-200" />
        <StatCard icon={HiCheckCircle} label="Approved" value={stats.activeStudents} bg="bg-gradient-to-br from-green-500 to-green-700" color="text-green-200" />
        <StatCard icon={HiClock} label="Pending Approval" value={stats.pendingStudents} bg="bg-gradient-to-br from-amber-500 to-orange-600" color="text-amber-200" />
        <StatCard icon={HiExclamation} label="Lost Items" value={stats.totalLost} bg="bg-gradient-to-br from-red-500 to-red-700" color="text-red-200" />
        <StatCard icon={HiDocumentSearch} label="Found Items" value={stats.totalFound} bg="bg-gradient-to-br from-teal-500 to-teal-700" color="text-teal-200" />
        <StatCard icon={HiCheckCircle} label="Recoveries" value={stats.successfulRecoveries} bg="bg-gradient-to-br from-purple-500 to-purple-700" color="text-purple-200" />
        <StatCard icon={HiCheckCircle} label="Recovery Rate" value={`${stats.recoveryRate}%`} bg="bg-gradient-to-br from-blue-500 to-blue-700" color="text-blue-200" />
      </div>

      {/* Pending Alert */}
      {stats.pendingStudents > 0 && (
        <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 rounded-xl p-4">
          <HiClock className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800 dark:text-amber-300">
            <strong>{stats.pendingStudents} student{stats.pendingStudents > 1 ? 's' : ''}</strong> pending approval.{' '}
            <Link to="/college-admin/students" className="underline font-medium">Review now →</Link>
          </p>
        </div>
      )}

      {/* Recent tables */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Students */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <HiUsers className="w-4 h-4 text-indigo-500" /> Recent Students
            </h3>
            <Link to="/college-admin/students" className="text-xs text-indigo-500 hover:underline">View all</Link>
          </div>
          {recentStudents.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No students yet</p>
          ) : (
            <div className="divide-y divide-gray-50 dark:divide-gray-800">
              {recentStudents.map((s) => (
                <div key={s._id} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {s.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{s.name}</p>
                    <p className="text-xs text-gray-500 truncate">{s.email}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                    s.collegeApprovalStatus === 'approved'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : s.collegeApprovalStatus === 'pending'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {s.collegeApprovalStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Items */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <HiDocumentSearch className="w-4 h-4 text-teal-500" /> Recent Lost & Found
            </h3>
            <Link to="/college-admin/items" className="text-xs text-teal-500 hover:underline">View all</Link>
          </div>
          {recentLostItems.length === 0 && recentFoundItems.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No items reported yet</p>
          ) : (
            <div className="divide-y divide-gray-50 dark:divide-gray-800">
              {[
                ...recentLostItems.map((i) => ({ ...i, _type: 'lost' })),
                ...recentFoundItems.map((i) => ({ ...i, _type: 'found' })),
              ]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 5)
                .map((item) => (
                  <div key={item._id} className="flex items-center gap-3 px-5 py-3">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${item._type === 'lost' ? 'bg-red-500' : 'bg-teal-500'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {item.itemName || item.publicDescription || 'Item'}
                      </p>
                      <p className="text-xs text-gray-500">{item.user?.name} • {item.category}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                      item._type === 'lost'
                        ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                        : 'bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400'
                    }`}>
                      {item._type}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CollegeAdminDashboard;
