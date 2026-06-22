import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { HiChartBar } from 'react-icons/hi';
import { Doughnut } from 'react-chartjs-2';
import '../../utils/chartSetup';

const collegeApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
collegeApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('collegeAdminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const CollegeAdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    collegeApi.get('/colleges/admin/analytics')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="animate-pulse space-y-4">Loading...</div>;
  if (!data) return null;

  const { stats, categoryStats } = data;

  const doughnutData = {
    labels: categoryStats.map((c) => c._id),
    datasets: [{
      data: categoryStats.map((c) => c.count),
      backgroundColor: ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#22c55e', '#3b82f6', '#14b8a6', '#f43f5e']
    }],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <HiChartBar className="w-6 h-6 text-indigo-500" /> Analytics
        </h1>
        <p className="text-gray-500 text-sm mt-1">Activity metrics for your college</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
          <p className="text-gray-500 text-sm">Total Lost</p>
          <p className="text-2xl font-bold text-red-500">{stats.totalLost}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
          <p className="text-gray-500 text-sm">Total Found</p>
          <p className="text-2xl font-bold text-green-500">{stats.totalFound}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
          <p className="text-gray-500 text-sm">Total Claims</p>
          <p className="text-2xl font-bold text-blue-500">{stats.totalClaims}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
          <p className="text-gray-500 text-sm">Recovery Rate</p>
          <p className="text-2xl font-bold text-indigo-500">
            {stats.totalLost > 0 ? Math.round((stats.resolvedClaims / stats.totalLost) * 100) : 0}%
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
          <h3 className="font-semibold mb-6 text-gray-900 dark:text-white">Lost Items by Category</h3>
          <div className="h-64 flex justify-center">
            {categoryStats.length > 0 ? (
              <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
            ) : (
              <div className="text-gray-400 flex items-center">No data available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollegeAdminAnalytics;
