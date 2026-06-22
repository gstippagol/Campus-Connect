import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { HiDocumentSearch, HiSearch } from 'react-icons/hi';

const collegeApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
collegeApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('collegeAdminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const CATEGORY_COLORS = {
  electronics: 'bg-blue-100 text-blue-700',
  clothing: 'bg-pink-100 text-pink-700',
  accessories: 'bg-purple-100 text-purple-700',
  documents: 'bg-yellow-100 text-yellow-700',
  books: 'bg-green-100 text-green-700',
  keys: 'bg-orange-100 text-orange-700',
  bags: 'bg-indigo-100 text-indigo-700',
  sports: 'bg-teal-100 text-teal-700',
  other: 'bg-gray-100 text-gray-700',
};

const CollegeAdminItems = () => {
  const [activeTab, setActiveTab] = useState('lost');
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [lostTotal, setLostTotal] = useState(0);
  const [foundTotal, setFoundTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      const [lostRes, foundRes] = await Promise.all([
        collegeApi.get('/colleges/admin/lost-items', { params }),
        collegeApi.get('/colleges/admin/found-items', { params }),
      ]);
      setLostItems(lostRes.data.items || []);
      setLostTotal(lostRes.data.total || 0);
      setFoundItems(foundRes.data.items || []);
      setFoundTotal(foundRes.data.total || 0);
    } catch (err) {
      toast.error('Failed to load items');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const items = activeTab === 'lost' ? lostItems : foundItems;
  const total = activeTab === 'lost' ? lostTotal : foundTotal;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <HiDocumentSearch className="w-6 h-6 text-teal-500" /> Lost & Found Items
        </h1>
        <p className="text-gray-500 text-sm mt-1">All items reported by students in your college</p>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 w-fit">
        {[
          { id: 'lost', label: `Lost (${lostTotal})`, color: 'text-red-500' },
          { id: 'found', label: `Found (${foundTotal})`, color: 'text-teal-500' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setPage(1); }}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-36 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <HiDocumentSearch className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No {activeTab} items reported yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900 dark:text-white truncate text-sm">
                    {item.itemName || item.publicDescription || 'Item'}
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    by {item.user?.name || 'Unknown'}
                  </p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-2 shrink-0 ${
                  activeTab === 'lost' ? 'bg-red-100 text-red-600' : 'bg-teal-100 text-teal-600'
                }`}>
                  {activeTab}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-gray-500">
                <div className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-gray-400">Category</span>
                  <span className={`px-1.5 py-0.5 rounded capitalize ${CATEGORY_COLORS[item.category] || 'bg-gray-100 text-gray-700'}`}>
                    {item.category}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-gray-400">Location</span>
                  <span className="truncate">{item.lastSeenLocation || item.foundLocation || '—'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-gray-400">Date</span>
                  <span>{new Date(item.dateLost || item.dateFound || item.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-gray-400">Status</span>
                  <span className={`px-1.5 py-0.5 rounded capitalize ${
                    item.status === 'active' ? 'bg-green-100 text-green-700'
                    : item.status === 'claimed' ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-700'
                  }`}>
                    {item.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 20 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of {total}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={page * 20 >= total}
              className="px-4 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollegeAdminItems;
