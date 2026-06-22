import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import axios from 'axios';

const AdminLoginPage = () => {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const { data: res } = await axios.post(`${import.meta.env.VITE_API_URL || '/api'}/admin/login`, data);
      localStorage.setItem('adminToken', res.accessToken);
      toast.success('Admin login successful');
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 px-4 py-12">
      
      {/* Login Type Switcher */}
      <div className="w-full max-w-md mb-6 flex rounded-xl bg-gray-800/50 p-1.5 border border-gray-700/50 shadow-sm">
        <Link to="/admin/login" className="flex-1 text-center py-2 text-sm font-medium rounded-lg transition-all bg-gray-700 shadow-sm text-white">Super Admin</Link>
        <Link to="/college-admin/login" className="flex-1 text-center py-2 text-sm font-medium rounded-lg transition-all text-gray-400 hover:text-white hover:bg-gray-700/40">College Admin</Link>
        <Link to="/login" className="flex-1 text-center py-2 text-sm font-medium rounded-lg transition-all text-gray-400 hover:text-white hover:bg-gray-700/40">Student</Link>
      </div>

      <div className="w-full max-w-md bg-gray-800 rounded-2xl p-8 text-white">
        <h1 className="text-2xl font-bold mb-2">Admin Portal</h1>
        <p className="text-gray-400 text-sm mb-6">Campus Connect Super Admin</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input {...register('email', { required: true })} type="email" className="w-full px-4 py-3 rounded-xl bg-gray-700 border border-gray-600 text-white" placeholder="admin@campusconnect.edu" />
          <input {...register('password', { required: true })} type="password" className="w-full px-4 py-3 rounded-xl bg-gray-700 border border-gray-600 text-white" placeholder="Password" />
          <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-primary-600 hover:bg-primary-700 rounded-xl font-medium transition-colors">
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;
