import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

const categories = ['electronics', 'clothing', 'accessories', 'documents', 'books', 'keys', 'bags', 'sports', 'other'];

const CreateFoundPage = () => {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (key !== 'publicImage' && data[key]) formData.append(key, data[key]);
      });
      const fileInput = document.getElementById('publicImage');
      if (fileInput?.files?.[0]) formData.append('publicImage', fileInput.files[0]);

      await api.post('/found-items', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Found item reported!');
      navigate('/found-items');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create report');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Report Found Item</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-green-600">Public Information</h2>
          <p className="text-xs text-gray-500">This information will be visible to everyone</p>
          <div>
            <label className="block text-sm font-medium mb-1">Category *</label>
            <select {...register('category', { required: true })} className="input-field">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Public Description *</label>
            <textarea {...register('publicDescription', { required: true })} className="input-field" rows={2} placeholder="General description (no identifying details)" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Public Image</label>
            <input id="publicImage" type="file" accept="image/*" className="input-field" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Found Location *</label>
              <input {...register('foundLocation', { required: true })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date Found *</label>
              <input {...register('dateFound', { required: true })} type="date" className="input-field" />
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4 border-2 border-primary-200 dark:border-primary-800">
          <h2 className="font-semibold text-primary-600">🔒 Hidden Verification Details</h2>
          <p className="text-xs text-gray-500">Encrypted and never shown publicly. Used for AI ownership verification.</p>
          <div>
            <label className="block text-sm font-medium mb-1">Serial Number</label>
            <input {...register('serialNumber')} className="input-field" placeholder="If applicable" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Unique Marks</label>
            <input {...register('uniqueMarks')} className="input-field" placeholder="Scratches, dents, etc." />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Color Details</label>
            <input {...register('colorDetails')} className="input-field" placeholder="Exact colors and shades" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Missing Parts</label>
            <input {...register('missingParts')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stickers / Labels</label>
            <input {...register('stickers')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Secret Characteristics</label>
            <textarea {...register('secretCharacteristics')} className="input-field" rows={2} placeholder="Any other identifying details only the owner would know" />
          </div>
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Submitting...' : 'Report Found Item'}
        </button>
      </form>
    </div>
  );
};

export default CreateFoundPage;
