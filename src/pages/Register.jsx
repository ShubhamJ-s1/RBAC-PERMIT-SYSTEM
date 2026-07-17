import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';
import { registerRequest } from '../services/authService';

const CUSTOM_ROLES = ['Admin', 'HOD', 'Viewer'];

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { username: '', email: '', phone: '', role: '', password: '' } });

  const onSubmit = async (data) => {
    setSubmitting(true);
    setError(null);
    try {
      // authService ke registerRequest ko hit karega jo status: PENDING banata hai
      await registerRequest({
        username: data.username,
        email: data.email,
        phone: data.phone,
        role: data.role,
        password: data.password,
      });
      
      setSuccess(true);
      // 3 seconds baad user ko login page par redirect kar dega
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left: Brand Panel (Exactly like Login Page) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-10 text-white lg:flex dark:bg-slate-950">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 -left-10 h-96 w-96 rounded-full bg-white/5" />
        
        <div className="relative z-10 flex items-center gap-2">
          <span className="text-2xl font-bold tracking-tight">
            Jindal Steel <span className="text-orange-500">SAF Control Room</span>
          </span>
        </div>
        
        <div className="-mt-32 relative z-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Downtime & Production Portal
          </p>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Join the control network and manage workflows in real-time.
          </h2>
          <p className="mt-4 text-slate-400">
            Submit your request. Your access level is governed strictly by administrator validation tokens.
          </p>
        </div>
        
        <p className="relative z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} Jindal Industrial Systems
        </p>
      </div>

      {/* Right: Form Panel (Matched Fonts, Sizes & Colors) */}
      <div className="flex items-center justify-center bg-slate-900 px-6 py-12 dark:bg-slate-950 text-white">
        <div className="w-full max-w-sm">
          {/* Mobile responsive header */}
          <div className="mb-8 flex flex-col gap-1 lg:hidden">
            <span className="text-xl font-bold">
              Jindal Steel <span className="text-orange-500">SAF Control Room</span>
            </span>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Downtime & Production Portal
            </p>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">Create Account</h1>
          <p className="mt-1 text-sm text-slate-400">Register your profile for administrator approval.</p>

          {/* Success Message Banner */}
          {success && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-green-900 bg-green-500/10 px-3 py-2 text-sm text-green-400">
              <ShieldCheck size={16} className="mt-0.5 shrink-0" />
              <span>Registration request sent! Redirecting to login for admin validation...</span>
            </div>
          )}

          {/* Error Message Banner */}
          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-900 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            
            {/* Username Field */}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Username</label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                placeholder="e.g. shubham_k"
                {...register('username', { required: 'Username is required' })}
              />
              {errors.username && <p className="mt-1 text-xs text-red-400">{errors.username.message}</p>}
            </div>

            {/* Email Field */}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Email Address</label>
              <input
                type="email"
                className="w-full rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                placeholder="name@jindalsteel.com"
                {...register('email', { 
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
                })}
              />
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
            </div>

            {/* Role Selection Dropdown (Matched with CUSTOM_ROLES) */}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Select Desired Role</label>
              <select
                defaultValue=""
                className="w-full rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                {...register('role', { required: 'Please select a role' })}
              >
                <option value="" disabled className="bg-slate-900">
                  Select Your Role
                </option>
                {CUSTOM_ROLES.map((r) => (
                  <option key={r} value={r} className="bg-slate-900">
                    {r}
                  </option>
                ))}
              </select>
              {errors.role && <p className="mt-1 text-xs text-red-400">{errors.role.message}</p>}
            </div>

            {/* Password Field */}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5 pr-10 text-sm text-white outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                  placeholder="••••••••"
                  {...register('password', { 
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' }
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}
            </div>

            {/* Submit Request Button (Orange Theme) */}
            <button
              type="submit"
              disabled={submitting || success}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              {submitting ? 'Submitting Request...' : 'Submit Access Request'}
            </button>

            {/* Back to Login */}
            <div className="text-center text-sm mt-2">
              <span className="text-slate-400">Already have an account? </span>
              <Link to="/login" className="font-medium text-orange-500 hover:underline">
                Sign In
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}