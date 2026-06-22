import { useState } from 'react';
import api from '../services/api';

const SearchPage = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [filters, setFilters] = useState({ type: '', category: '', location: '' });

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.get('/feed/search', { params: { q: query, ...filters } });
      setResults(data.results);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Smart Search</h1>
      <form onSubmit={handleSearch} className="card p-4 mb-6">
        <div className="flex gap-2 mb-3">
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="input-field flex-1" placeholder="Search items, categories, locations..." />
          <button type="submit" className="btn-primary">Search</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <select className="input-field w-auto text-sm" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
            <option value="">All Types</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
          <select className="input-field w-auto text-sm" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All Categories</option>
            {['electronics', 'clothing', 'accessories', 'documents', 'books', 'keys', 'bags', 'sports', 'other'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input className="input-field w-auto text-sm" placeholder="Location" value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} />
        </div>
      </form>

      {results && (
        <div className="space-y-4">
          {results.lost?.map((item) => (
            <div key={item._id} className="card p-4">
              <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Lost</span>
              <h3 className="font-semibold mt-1">{item.itemName}</h3>
              <p className="text-sm text-gray-500">📍 {item.lastSeenLocation}</p>
            </div>
          ))}
          {results.found?.map((item) => (
            <div key={item._id} className="card p-4">
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Found</span>
              <h3 className="font-semibold mt-1">{item.publicDescription}</h3>
              <p className="text-sm text-gray-500">📍 {item.foundLocation}</p>
            </div>
          ))}
          {!results.lost?.length && !results.found?.length && (
            <p className="text-center text-gray-500 py-8">No results found</p>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
