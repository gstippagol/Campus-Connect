import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import api from '../services/api';

const ProfilePage = () => {
  const { user } = useSelector((state) => state.auth);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: { name: user?.name, bio: user?.bio, phone: user?.phone, institution: user?.institution },
  });

  const onSubmit = async (data) => {
    try {
      await api.put('/auth/profile', data);
      toast.success('Profile updated');
    } catch (err) {
      toast.error('Update failed');
    }
  };

  const handleAvatarUpload = async (e) => {
    const formData = new FormData();
    formData.append('avatar', e.target.files[0]);
    try {
      await api.post('/auth/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Avatar updated');
    } catch {
      toast.error('Upload failed');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Profile Settings</h1>
      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-2xl font-bold text-primary-600 overflow-hidden">
            {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user?.name?.charAt(0)}
          </div>
          <div>
            <label className="btn-secondary text-sm cursor-pointer">
              Change Photo
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </label>
          </div>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input {...register('name')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input value={user?.email} disabled className="input-field opacity-60" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Institution</label>
            <input {...register('institution')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input {...register('phone')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Bio</label>
            <textarea {...register('bio')} className="input-field" rows={3} />
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
