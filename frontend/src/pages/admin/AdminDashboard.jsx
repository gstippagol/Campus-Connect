import { useEffect, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import axios from 'axios';
import '../../utils/chartSetup';

const adminApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.get('/admin/dashboard')
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-red-700 dark:text-red-400">
        <p className="font-medium">{error}</p>
        <button onClick={() => { localStorage.removeItem('adminToken'); window.location.href = '/admin/login'; }} className="mt-3 text-sm underline">
          Back to login
        </button>
      </div>
    );
  }

  if (!data) return <div className="text-gray-600 dark:text-gray-300 animate-pulse">Loading dashboard...</div>;

  const { stats, charts } = data;
  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, color: 'bg-blue-500' },
    { label: 'Active Users', value: stats.activeUsers, color: 'bg-green-500' },
    { label: 'Lost Items', value: stats.totalLost, color: 'bg-red-500' },
    { label: 'Found Items', value: stats.totalFound, color: 'bg-emerald-500' },
    { label: 'Total Claims', value: stats.totalClaims, color: 'bg-purple-500' },
    { label: 'Recoveries', value: stats.successfulRecoveries, color: 'bg-indigo-500' },
    { label: 'Recovery Rate', value: `${stats.recoveryRate}%`, color: 'bg-cyan-500' },
    { label: 'AI Accuracy', value: `${stats.aiAccuracy}%`, color: 'bg-pink-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Super Admin Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white dark:bg-dark-card rounded-xl p-5 shadow-sm">
            <div className={`w-3 h-3 rounded-full ${card.color} mb-3`} />
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
            <p className="text-sm text-gray-500">{card.label}</p>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-dark-card rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">User Growth</h3>
          <Line data={{
            labels: charts.userGrowth?.map((d) => d._id) || [],
            datasets: [{ label: 'Users', data: charts.userGrowth?.map((d) => d.count) || [], borderColor: '#6366f1', tension: 0.4 }],
          }} options={{ responsive: true }} />
        </div>
        <div className="bg-white dark:bg-dark-card rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Monthly Claims</h3>
          <Bar data={{
            labels: charts.monthlyActivity?.map((d) => d._id) || [],
            datasets: [{ label: 'Claims', data: charts.monthlyActivity?.map((d) => d.count) || [], backgroundColor: '#8b5cf6' }],
          }} options={{ responsive: true }} />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
