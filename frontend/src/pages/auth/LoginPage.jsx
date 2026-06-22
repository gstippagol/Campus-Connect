import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login, clearError } from '../../store/slices/authSlice';
import { useEffect, useState } from 'react';
import axios from 'axios';

const LoginPage = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, isAuthenticated } = useSelector((state) => state.auth);

  // Local error state for richer UI (pending / rejected / generic)
  const [loginError, setLoginError] = useState(null); // null | { type, message }

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data) => {
    setLoginError(null);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL || '/api'}/auth/login`,
        data
      );
      // Successful login
      localStorage.setItem('accessToken', res.data.accessToken);
      dispatch(login.fulfilled(res.data, '', data));
      navigate('/dashboard');
    } catch (err) {
      const resData = err.response?.data;
      if (resData?.pending) {
        setLoginError({ type: 'pending', message: resData.message });
      } else if (resData?.rejected) {
        setLoginError({ type: 'rejected', message: resData.message });
      } else {
        setLoginError({ type: 'generic', message: resData?.message || 'Login failed. Please try again.' });
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50 to-purple-50 dark:from-dark-bg dark:to-primary-950/20">
      
      {/* Login Type Switcher */}
      <div className="w-full max-w-md mb-6 flex rounded-xl bg-white/50 dark:bg-gray-800/50 p-1.5 border border-white/20 dark:border-gray-700/50 backdrop-blur-md shadow-sm">
        <Link to="/admin/login" className="flex-1 text-center py-2 text-sm font-medium rounded-lg transition-all text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-gray-700/40">Super Admin</Link>
        <Link to="/college-admin/login" className="flex-1 text-center py-2 text-sm font-medium rounded-lg transition-all text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-gray-700/40">College Admin</Link>
        <Link to="/login" className="flex-1 text-center py-2 text-sm font-medium rounded-lg transition-all bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-white">Student</Link>
      </div>

      <div className="w-full max-w-md card p-8">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold">CC</span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold">Welcome Back</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your Campus Connect account</p>
        </div>

        {/* ── Pending approval banner ── */}
        {loginError?.type === 'pending' && (
          <div className="mb-4 rounded-xl border border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-900/20 p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-800/40 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Account Pending Approval</p>
                <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5 leading-relaxed">
                  Your registration is waiting for your college admin to approve it. Please check back later.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Rejected banner ── */}
        {loginError?.type === 'rejected' && (
          <div className="mb-4 rounded-xl border border-red-200 dark:border-red-700/50 bg-red-50 dark:bg-red-900/20 p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-800/40 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-red-800 dark:text-red-300">Account Request Rejected</p>
                <p className="text-xs text-red-700 dark:text-red-400 mt-0.5 leading-relaxed">
                  Your registration was rejected by the college admin. Please contact your institution for more information.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Generic error ── */}
        {loginError?.type === 'generic' && (
          <div className="mb-4 rounded-xl border border-red-200 dark:border-red-700/50 bg-red-50 dark:bg-red-900/20 p-3">
            <p className="text-sm text-red-700 dark:text-red-300">{loginError.message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              {...register('email', { required: 'Email is required' })}
              type="email"
              className="input-field"
              placeholder="student@college.edu"
              onChange={() => setLoginError(null)}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              {...register('password', { required: 'Password is required' })}
              type="password"
              className="input-field"
              placeholder="••••••••"
              onChange={() => setLoginError(null)}
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>
          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm text-primary-600 hover:underline">Forgot password?</Link>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-600 font-medium hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
