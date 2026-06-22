import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const adminApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
adminApi.interceptors.request.use((c) => { c.headers.Authorization = `Bearer ${localStorage.getItem('adminToken')}`; return c; });

const AdminClaims = () => {
  const [claims, setClaims] = useState([]);

  useEffect(() => {
    adminApi.get('/admin/claims').then(({ data }) => setClaims(data.claims)).catch(console.error);
  }, []);

  const override = async (id, decision) => {
    await adminApi.patch(`/admin/claims/${id}/override`, { decision, reason: 'Admin override' });
    toast.success(`Claim ${decision}`);
    const { data } = await adminApi.get('/admin/claims');
    setClaims(data.claims);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Claim Management</h1>
      <div className="space-y-4">
        {claims.map((claim) => (
          <div key={claim._id} className="bg-white dark:bg-dark-card rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{claim.claimant?.name} → {claim.foundItem?.publicDescription?.substring(0, 50)}</p>
                <p className="text-sm text-gray-500 mt-1">AI Score: {claim.confidenceScore}% · Status: {claim.status}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => override(claim._id, 'approved')} className="text-xs px-3 py-1 bg-green-100 text-green-700 rounded-lg">Approve</button>
                <button onClick={() => override(claim._id, 'rejected')} className="text-xs px-3 py-1 bg-red-100 text-red-700 rounded-lg">Reject</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminClaims;
