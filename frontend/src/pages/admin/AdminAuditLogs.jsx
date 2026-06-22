import { useEffect, useState } from 'react';
import axios from 'axios';

const adminApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
adminApi.interceptors.request.use((c) => { c.headers.Authorization = `Bearer ${localStorage.getItem('adminToken')}`; return c; });

const AdminAuditLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    adminApi.get('/admin/audit-logs').then(({ data }) => setLogs(data.logs)).catch(console.error);
  }, []);

  const exportCSV = () => {
    window.open(`${import.meta.env.VITE_API_URL || '/api'}/admin/audit-logs/export?token=${localStorage.getItem('adminToken')}`);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Logs</h1>
        <button onClick={exportCSV} className="btn-primary text-sm">Export CSV</button>
      </div>
      <div className="bg-white dark:bg-dark-card rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-dark-bg">
            <tr>
              <th className="text-left p-4">Date</th>
              <th className="text-left p-4">Action</th>
              <th className="text-left p-4">User</th>
              <th className="text-left p-4">Resource</th>
              <th className="text-left p-4">IP</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log._id} className="border-t border-gray-100 dark:border-dark-border">
                <td className="p-4">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="p-4"><span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded text-xs font-medium">{log.action}</span></td>
                <td className="p-4">{log.user?.name || log.admin?.name || '-'}</td>
                <td className="p-4">{log.resource}</td>
                <td className="p-4 text-xs">{log.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminAuditLogs;
