import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';

const ForgotPasswordPage = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      await api.post('/auth/forgot-password', data);
      toast.success('Reset link sent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset link');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md card p-8">
        <h1 className="text-2xl font-bold mb-2">Forgot Password</h1>
        <p className="text-gray-500 text-sm mb-6">Enter your email to receive a reset link</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input {...register('email', { required: true })} type="email" className="input-field" placeholder="student@college.edu" />
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">Send Reset Link</button>
        </form>
        <Link to="/login" className="block text-center text-sm text-primary-600 mt-4">Back to login</Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
