import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import axios from 'axios';
import { HiEye, HiEyeOff, HiOfficeBuilding } from 'react-icons/hi';

const CollegeAdminLoginPage = () => {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data) => {
    try {
      const { data: res } = await axios.post(
        `${import.meta.env.VITE_API_URL || '/api'}/colleges/admin/login`,
        data
      );
      localStorage.setItem('collegeAdminToken', res.accessToken);
      localStorage.setItem('collegeData', JSON.stringify(res.college));
      toast.success(`Welcome, ${res.college.adminName}!`);
      navigate('/college-admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900 px-4">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="relative w-full max-w-md">
        {/* Login Type Switcher */}
        <div className="w-full mb-6 flex rounded-xl bg-white/5 p-1.5 border border-white/10 backdrop-blur-md shadow-sm">
          <Link to="/admin/login" className="flex-1 text-center py-2 text-sm font-medium rounded-lg transition-all text-purple-300/70 hover:text-white hover:bg-white/10">Super Admin</Link>
          <Link to="/college-admin/login" className="flex-1 text-center py-2 text-sm font-medium rounded-lg transition-all bg-white/10 shadow-sm text-white">College Admin</Link>
          <Link to="/login" className="flex-1 text-center py-2 text-sm font-medium rounded-lg transition-all text-purple-300/70 hover:text-white hover:bg-white/10">Student</Link>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg shadow-purple-500/30 mb-4">
              <HiOfficeBuilding className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">College Admin Portal</h1>
            <p className="text-purple-300/70 text-sm mt-1">Campus Connect — Institution Dashboard</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-purple-200 mb-1.5">College Admin Email</label>
              <input
                {...register('email', { required: true })}
                id="college-admin-email"
                type="email"
                placeholder="directormusem@uni-mysore.ac.in"
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-purple-200 mb-1.5">Password</label>
              <div className="relative">
                <input
                  {...register('password', { required: true })}
                  id="college-admin-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-white/10 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                >
                  {showPassword ? <HiEyeOff className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button
              id="college-admin-login-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : 'Sign In to College Portal'}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};

export default CollegeAdminLoginPage;
