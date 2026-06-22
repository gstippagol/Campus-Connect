import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

const categories = ['electronics', 'clothing', 'accessories', 'documents', 'books', 'keys', 'bags', 'sports', 'other'];

const CreateLostPage = () => {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();

      // Append all fields except 'images' and 'tags' (handled separately)
      Object.keys(data).forEach((key) => {
        if (key !== 'images' && key !== 'tags' && data[key] !== undefined && data[key] !== '') {
          formData.append(key, data[key]);
        }
      });

      // Append tags as a JSON array string
      if (data.tags) {
        const tagsArray = data.tags.split(',').map((t) => t.trim()).filter(Boolean);
        formData.append('tags', JSON.stringify(tagsArray));
      } else {
        formData.append('tags', JSON.stringify([]));
      }

      // Append image files
      const fileInput = document.getElementById('images');
      if (fileInput?.files) {
        Array.from(fileInput.files).forEach((file) => formData.append('images', file));
      }

      await api.post('/lost-items', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Lost item reported!');
      navigate('/lost-items');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create report');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Report Lost Item</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Item Name *</label>
          <input {...register('itemName', { required: true })} className="input-field" placeholder="e.g., Black Wallet" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Category *</label>
          <select {...register('category', { required: true })} className="input-field">
            <option value="">Select category</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description *</label>
          <textarea {...register('description', { required: true })} className="input-field" rows={3} placeholder="Describe your item in detail..." />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Last Seen Location *</label>
            <input {...register('lastSeenLocation', { required: true })} className="input-field" placeholder="Library Block" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date Lost *</label>
            <input {...register('dateLost', { required: true })} type="date" className="input-field" />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Reward Amount</label>
            <input {...register('rewardAmount')} type="number" className="input-field" placeholder="0" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tags (comma separated)</label>
            <input {...register('tags')} className="input-field" placeholder="wallet, leather, black" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Images (up to 5)</label>
          <input id="images" type="file" multiple accept="image/*" className="input-field" />
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Submitting...' : 'Report Lost Item'}
        </button>
      </form>
    </div>
  );
};

export default CreateLostPage;
