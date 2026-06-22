import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const adminApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
adminApi.interceptors.request.use((c) => { c.headers.Authorization = `Bearer ${localStorage.getItem('adminToken')}`; return c; });

const thresholds = [70, 75, 80, 85, 90];

const AdminAISettings = () => {
  const [threshold, setThreshold] = useState(80);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    adminApi.get('/admin/ai-settings').then(({ data }) => {
      setThreshold(data.threshold);
      setSessions(data.sessions);
    }).catch(console.error);
  }, []);

  const updateThreshold = async (value) => {
    await adminApi.put('/admin/ai-settings/threshold', { threshold: value });
    setThreshold(value);
    toast.success(`Threshold updated to ${value}%`);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">AI Control Center</h1>

      <div className="bg-white dark:bg-dark-card rounded-xl p-6 shadow-sm mb-6">
        <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Match Threshold</h3>
        <div className="flex flex-wrap gap-3">
          {thresholds.map((t) => (
            <button
              key={t}
              onClick={() => updateThreshold(t)}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${threshold === t ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-dark-bg hover:bg-primary-50'}`}
            >
              {t}%
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-3">Claims with confidence score below this threshold will be rejected.</p>
      </div>

      <div className="bg-white dark:bg-dark-card rounded-xl p-6 shadow-sm">
        <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Recent Verification Sessions</h3>
        <div className="space-y-3">
          {sessions.map((s) => (
            <div key={s._id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-dark-bg rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{s.claimant?.name}</p>
                <p className="text-xs text-gray-500">{new Date(s.createdAt).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className={`text-sm font-bold ${s.result === 'approved' ? 'text-green-600' : 'text-red-600'}`}>{s.confidenceScore}%</p>
                <p className="text-xs text-gray-500">{s.result}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminAISettings;
