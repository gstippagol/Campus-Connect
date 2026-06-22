import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { HiClipboardList } from 'react-icons/hi';

const collegeApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
collegeApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('collegeAdminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const CollegeAdminClaims = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    collegeApi.get('/colleges/admin/claims')
      .then(({ data }) => setClaims(data.claims || []))
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load claims'))
      .finally(() => setLoading(false));
  }, []);

  const override = async (id, decision) => {
    try {
      await collegeApi.patch(`/colleges/admin/claims/${id}/override`, { decision });
      toast.success(`Claim ${decision}`);
      const { data } = await collegeApi.get('/colleges/admin/claims');
      setClaims(data.claims || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update claim');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <HiClipboardList className="w-6 h-6 text-indigo-500" /> Claim Management
        </h1>
        <p className="text-gray-500 text-sm mt-1">Manage and override item claims for your students</p>
      </div>
      
      {loading ? (
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 dark:bg-gray-800 rounded-xl" />)}
        </div>
      ) : claims.length === 0 ? (
        <div className="text-center py-20 text-gray-500">No claims found</div>
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => (
            <div key={claim._id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {claim.claimant?.name} → {claim.foundItem?.publicDescription?.substring(0, 50)}...
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Status: <span className="capitalize font-medium">{claim.status}</span>
                  </p>
                </div>
                {claim.status === 'pending' || claim.status === 'verifying' ? (
                  <div className="flex gap-2">
                    <button onClick={() => override(claim._id, 'approved')} className="text-xs px-3 py-1.5 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 rounded-lg transition-colors">Approve</button>
                    <button onClick={() => override(claim._id, 'rejected')} className="text-xs px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg transition-colors">Reject</button>
                  </div>
                ) : (
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${claim.status === 'approved' || claim.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {claim.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CollegeAdminClaims;
