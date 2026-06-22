import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Line, Doughnut } from 'react-chartjs-2';
import '../utils/chartSetup';
import api from '../services/api';

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);
  const [categoryData, setCategoryData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, monthlyRes, categoryRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/monthly-activity'),
          api.get('/dashboard/category-analytics'),
        ]);
        setStats(statsRes.data.stats);
        setMonthlyData(monthlyRes.data);
        setCategoryData(categoryRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const statCards = stats ? [
    { label: 'Lost Reports', value: stats.lostReports, color: 'from-red-500 to-orange-500', link: '/lost-items' },
    { label: 'Found Reports', value: stats.foundReports, color: 'from-green-500 to-emerald-500', link: '/found-items' },
    { label: 'Active Claims', value: stats.activeClaims, color: 'from-blue-500 to-cyan-500', link: '/feed' },
    { label: 'Approved Claims', value: stats.approvedClaims, color: 'from-purple-500 to-pink-500' },
    { label: 'Rejected Claims', value: stats.rejectedClaims, color: 'from-gray-500 to-gray-600' },
    { label: 'Recovery Rate', value: `${stats.recoveryRate}%`, color: 'from-primary-500 to-indigo-500' },
  ] : [];

  const getChartLabels = () => {
    if (!monthlyData) return [];
    const labels = new Set([
      ...(monthlyData.lostActivity?.map((d) => d._id) || []),
      ...(monthlyData.foundActivity?.map((d) => d._id) || [])
    ]);
    return Array.from(labels).sort();
  };

  const chartLabels = getChartLabels();

  const lineChartData = monthlyData ? {
    labels: chartLabels,
    datasets: [
      { 
        label: 'Lost', 
        data: chartLabels.map(label => monthlyData.lostActivity?.find(d => d._id === label)?.count || 0), 
        borderColor: '#ef4444', 
        tension: 0.4 
      },
      { 
        label: 'Found', 
        data: chartLabels.map(label => monthlyData.foundActivity?.find(d => d._id === label)?.count || 0), 
        borderColor: '#22c55e', 
        tension: 0.4 
      },
    ],
  } : null;

  const getDoughnutLabels = () => {
    if (!categoryData) return [];
    const labels = new Set([
      ...(categoryData.lostCategories?.map((c) => c._id) || []),
      ...(categoryData.foundCategories?.map((c) => c._id) || [])
    ]);
    return Array.from(labels);
  };

  const doughnutLabels = getDoughnutLabels();

  const doughnutData = categoryData ? {
    labels: doughnutLabels,
    datasets: [
      { 
        label: 'Total Items',
        data: doughnutLabels.map(label => {
          const lostCount = categoryData.lostCategories?.find(c => c._id === label)?.count || 0;
          const foundCount = categoryData.foundCategories?.find(c => c._id === label)?.count || 0;
          return lostCount + foundCount;
        }), 
        backgroundColor: ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#22c55e', '#3b82f6', '#14b8a6', '#f43f5e', '#8b5cf6'] 
      }
    ],
  } : null;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-gray-500 mt-1">Here's your campus activity overview</p>

        {/* College info badge */}
        {user?.college && (
          <div className="mt-4 inline-flex flex-wrap items-center gap-3">
            {/* College name */}
            <div className="flex items-center gap-2 bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800/40 rounded-xl px-4 py-2">
              <svg className="w-4 h-4 text-primary-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <span className="text-sm font-semibold text-primary-700 dark:text-primary-300">
                {user.college.name}
              </span>
            </div>

            {/* Department */}
            {user?.department && (
              <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 rounded-xl px-3 py-2">
                <svg className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{user.department}</span>
              </div>
            )}

            {/* USN */}
            {user?.usn && (
              <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 rounded-xl px-3 py-2">
                <svg className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2" />
                </svg>
                <code className="text-xs font-bold text-gray-600 dark:text-gray-400 tracking-wide">{user.usn}</code>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {statCards.map((card) => (
          <Link key={card.label} to={card.link || '#'} className="card p-5 hover:shadow-lg group">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white text-lg mb-3 group-hover:scale-110 transition-transform`}>
              {card.label.charAt(0)}
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-sm text-gray-500">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Monthly Activity</h3>
          {lineChartData && <Line data={lineChartData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />}
        </div>
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Category Analytics</h3>
          {doughnutData && <Doughnut data={doughnutData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mt-6">
        <Link to="/report-lost" className="card p-6 text-center hover:border-red-300 transition-colors">
          <span className="text-3xl mb-2 block">📋</span>
          <h3 className="font-semibold">Report Lost Item</h3>
          <p className="text-sm text-gray-500 mt-1">Lost something? Report it now</p>
        </Link>
        <Link to="/report-found" className="card p-6 text-center hover:border-green-300 transition-colors">
          <span className="text-3xl mb-2 block">🔍</span>
          <h3 className="font-semibold">Report Found Item</h3>
          <p className="text-sm text-gray-500 mt-1">Found something? Help return it</p>
        </Link>
      </div>
    </div>
  );
};

export default DashboardPage;
