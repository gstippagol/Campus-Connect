import { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';

const FeedPage = () => {
  const [feed, setFeed] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ type: '', category: '', search: '' });
  const observer = useRef();
  const loadingRef = useRef(false);

  const fetchFeed = useCallback(async (pageNum, reset = false) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const params = { page: pageNum, limit: 10, ...filters };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const { data } = await api.get('/feed', { params });
      setFeed((prev) => reset ? data.feed : [...prev, ...data.feed]);
      setHasMore(pageNum < data.pages);
      setPage(pageNum);
    } catch (err) {
      console.error(err);
    }
    loadingRef.current = false;
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    fetchFeed(1, true);
  }, [filters, fetchFeed]);

  const lastElementRef = useCallback((node) => {
    if (loadingRef.current) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loadingRef.current) {
        fetchFeed(page + 1);
      }
    });
    if (node) observer.current.observe(node);
  }, [hasMore, page, fetchFeed]);

  const categories = ['electronics', 'clothing', 'accessories', 'documents', 'books', 'keys', 'bags', 'sports', 'other'];

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Community Feed</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        <input
          type="text"
          placeholder="Search items..."
          className="input-field flex-1 min-w-[200px]"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select className="input-field w-auto" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="">All Types</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
        <select className="input-field w-auto" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="space-y-4">
        {feed.map((item, i) => (
          <motion.div
            key={item._id}
            ref={i === feed.length - 1 ? lastElementRef : null}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-5"
          >
            <div className="flex items-start gap-4">
              {item.publicImage?.url || item.images?.[0]?.url ? (
                <img src={item.publicImage?.url || item.images[0].url} alt="" className="w-16 h-16 rounded-xl object-cover" />
              ) : (
                <div className="w-16 h-16 bg-gray-100 dark:bg-dark-bg rounded-xl flex items-center justify-center text-2xl">
                  {item.feedType === 'found' ? '🔍' : '📋'}
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${item.feedType === 'found' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                    {item.feedType === 'found' ? 'Found' : 'Lost'}
                  </span>
                  <span className="text-xs text-gray-500 capitalize">{item.category}</span>
                  {(item.status === 'recovered' || item.status === 'returned') && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 ml-auto">
                      ✓ {item.status === 'recovered' ? 'Found!' : 'Returned!'}
                    </span>
                  )}
                </div>
                <h3 className="font-semibold">{item.itemName || item.publicDescription?.substring(0, 60)}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  📍 {item.lastSeenLocation || item.foundLocation} · {new Date(item.createdAt).toLocaleDateString()}
                </p>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center text-xs font-medium">
                      {item.user?.name?.charAt(0)}
                    </div>
                    <span className="text-xs text-gray-500">{item.user?.name}</span>
                  </div>
                  {item.feedType === 'found' ? (
                    <Link to={`/claim/${item._id}`} className="text-sm text-primary-600 font-medium hover:underline ml-auto">Claim Item →</Link>
                  ) : (
                    <span className="text-xs text-gray-400 ml-auto">{item.reactions?.length || 0} reactions</span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {loading && <div className="text-center py-4"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>}
        {!hasMore && feed.length > 0 && <p className="text-center text-gray-500 text-sm py-4">No more posts</p>}
      </div>
    </div>
  );
};

export default FeedPage;
