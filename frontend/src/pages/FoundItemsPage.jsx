import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

const FoundItemsPage = () => {
  const [items, setItems] = useState([]);

  const fetchItems = () => {
    api.get('/found-items/my').then(({ data }) => setItems(data.items)).catch(console.error);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/found-items/${id}`, { status });
      toast.success(status === 'returned' ? 'Item marked as returned!' : 'Status updated');
      fetchItems();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Found Reports</h1>
        <Link to="/report-found" className="btn-primary text-sm">+ Report Found</Link>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item._id} className="card p-4">
            {item.publicImage?.url && <img src={item.publicImage.url} alt="" className="w-full h-40 object-cover rounded-xl mb-3" />}
            <h3 className="font-semibold">{item.publicDescription?.substring(0, 50)}</h3>
            <p className="text-sm text-gray-500 mt-1">📍 {item.foundLocation}</p>
            <div className="flex justify-between items-end mt-2">
              <span className={`inline-block text-xs px-2 py-0.5 rounded-full capitalize ${
                item.status === 'active' ? 'bg-green-100 text-green-700' 
                : item.status === 'returned' ? 'bg-blue-100 text-blue-700'
                : item.status === 'claimed' ? 'bg-purple-100 text-purple-700'
                : 'bg-gray-100 text-gray-600'
              }`}>{item.status}</span>
              
              {item.status === 'active' && (
                <button 
                  onClick={() => updateStatus(item._id, 'returned')} 
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700 hover:underline"
                >
                  Mark as Returned
                </button>
              )}
              {item.status === 'returned' && (
                <button 
                  onClick={() => updateStatus(item._id, 'active')} 
                  className="text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline"
                >
                  Mark as Not Returned
                </button>
              )}
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-gray-500 col-span-full text-center py-12">No found reports yet</p>}
      </div>
    </div>
  );
};

export default FoundItemsPage;
