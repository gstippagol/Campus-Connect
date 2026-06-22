import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { register as registerUser, clearError, clearRegisterSuccess } from '../../store/slices/authSlice';
import { useEffect, useState, useRef } from 'react';
import axios from 'axios';

const RegisterPage = () => {
  const { register, handleSubmit, formState: { errors }, watch } = useForm();
  const dispatch = useDispatch();
  const { loading, error, pendingApproval, pendingCollegeName, registerSuccess } = useSelector((state) => state.auth);

  // Email validation state
  const [emailStatus, setEmailStatus] = useState(null); // null | 'checking' | 'matched' | 'no_match'
  const [matchedCollege, setMatchedCollege] = useState(null);
  const debounceRef = useRef(null);

  const emailValue = watch('email');

  useEffect(() => {
    if (error) { toast.error(error); dispatch(clearError()); }
  }, [error, dispatch]);

  // Cleanup on unmount
  useEffect(() => () => dispatch(clearRegisterSuccess()), [dispatch]);

  // Real-time email keyword check
  useEffect(() => {
    if (!emailValue || !emailValue.includes('@')) {
      setEmailStatus(null);
      setMatchedCollege(null);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setEmailStatus('checking');
      try {
        const { data } = await axios.post(
          `${import.meta.env.VITE_API_URL || '/api'}/colleges/validate-email`,
          { email: emailValue }
        );
        if (data.matched) {
          setEmailStatus('matched');
          setMatchedCollege(data.college);
        } else {
          setEmailStatus('no_match');
          setMatchedCollege(null);
        }
      } catch {
        setEmailStatus(null);
      }
    }, 600);
  }, [emailValue]);

  const onSubmit = (data) => dispatch(registerUser(data));

  // ── Pending Approval Screen ──────────────────────────────────────────────────
  if (registerSuccess && pendingApproval) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50 to-purple-50 dark:from-dark-bg dark:to-primary-950/20">
        <div className="w-full max-w-md card p-8 text-center">
          {/* Clock icon */}
          <div className="mx-auto mb-6 w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <svg className="w-10 h-10 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Request Submitted!
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            Your account has been submitted for approval to
          </p>

          {/* College name badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-200 dark:border-primary-700/40 mb-6">
            <svg className="w-4 h-4 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span className="font-semibold text-primary-700 dark:text-primary-300 text-sm">
              {pendingCollegeName || 'Your College'}
            </span>
          </div>

          {/* Steps */}
          <div className="space-y-3 text-left mb-8">
            {[
              { step: '1', done: true,  text: 'Account request submitted' },
              { step: '2', done: false, text: 'College admin reviews your request' },
              { step: '3', done: false, text: 'You receive approval & can log in' },
            ].map(({ step, done, text }) => (
              <div key={step} className="flex items-center gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  done
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                }`}>
                  {done ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : step}
                </div>
                <span className={`text-sm ${done ? 'text-gray-700 dark:text-gray-300 font-medium' : 'text-gray-400'}`}>
                  {text}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-left mb-6">
            <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
              <strong>What's next?</strong> The college admin will review your registration. Once approved, you can log in using your email and password. You'll be notified via email when your account is approved.
            </p>
          </div>

          <Link
            to="/login"
            className="btn-primary w-full inline-block text-center"
          >
            Go to Login
          </Link>

          <p className="text-xs text-gray-400 mt-4">
            Already approved?{' '}
            <Link to="/login" className="text-primary-500 hover:underline">Try logging in</Link>
          </p>
        </div>
      </div>
    );
  }

  // ── Registration Form ────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50 to-purple-50 dark:from-dark-bg dark:to-primary-950/20">
      <div className="w-full max-w-md card p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="text-gray-500 text-sm mt-1">Join Campus Connect with your college email</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium mb-1">Full Name <span className="text-red-400">*</span></label>
            <input
              {...register('name', { required: 'Name is required' })}
              className="input-field"
              placeholder="John Doe"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          {/* College Email */}
          <div>
            <label className="block text-sm font-medium mb-1">College Email <span className="text-red-400">*</span></label>
            <div className="relative">
              <input
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
                })}
                type="email"
                className={`input-field pr-10 transition-all ${
                  emailStatus === 'matched'
                    ? 'border-green-400 focus:ring-green-400'
                    : emailStatus === 'no_match'
                    ? 'border-red-400 focus:ring-red-400'
                    : ''
                }`}
                placeholder="yourname@college.edu"
              />
              {/* Status indicator */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {emailStatus === 'checking' && (
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-primary-500 rounded-full animate-spin" />
                )}
                {emailStatus === 'matched' && (
                  <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {emailStatus === 'no_match' && (
                  <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </div>
            </div>

            {/* Feedback */}
            {emailStatus === 'matched' && matchedCollege && (
              <div className="mt-1.5 flex items-center gap-1.5 text-green-600 text-xs">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Email matches <strong>{matchedCollege.name}</strong>
              </div>
            )}
            {emailStatus === 'no_match' && (
              <div className="mt-1.5 flex items-start gap-1.5 text-red-500 text-xs">
                <svg className="w-3.5 h-3.5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Email does not match any registered institute. Please use your college-issued email or contact your institution admin.</span>
              </div>
            )}
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>

          {/* Institution (auto-filled) */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Institution <span className="text-gray-400 font-normal">(auto-filled)</span>
            </label>
            <input
              {...register('institution')}
              className="input-field bg-gray-50 dark:bg-gray-800/50 cursor-not-allowed"
              placeholder={matchedCollege?.name || 'Detected from your email'}
              value={matchedCollege?.name || ''}
              readOnly
            />
          </div>

          {/* Department + USN */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Department <span className="text-red-400">*</span></label>
              <input
                {...register('department', { required: 'Department is required' })}
                className="input-field"
                placeholder="e.g. Computer Science"
              />
              {errors.department && <p className="text-red-500 text-xs mt-1">{errors.department.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">USN <span className="text-red-400">*</span></label>
              <input
                {...register('usn', { required: 'USN is required' })}
                className="input-field"
                placeholder="e.g. 1MU21CS045"
                style={{ textTransform: 'uppercase' }}
              />
              {errors.usn && <p className="text-red-500 text-xs mt-1">{errors.usn.message}</p>}
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium mb-1">Password <span className="text-red-400">*</span></label>
            <input
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Min 6 characters' },
              })}
              type="password"
              className="input-field"
              placeholder="Min. 6 characters"
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>

          {/* Info notice */}
          <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 rounded-xl p-3">
            <svg className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
              Your account will require <strong>college admin approval</strong> before you can log in. Only one account per email or USN is allowed.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || emailStatus === 'no_match' || emailStatus === 'checking' || emailStatus === null}
            className="btn-primary w-full disabled:opacity-60"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Submitting request...
              </span>
            ) : 'Submit for Approval'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
