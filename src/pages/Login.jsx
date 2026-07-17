import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getDemoAccounts } from '../services/authService';
import { loginRequest } from '../services/authService';
import { useEffect } from 'react';

// Naye Custom Roles define kiye hain (Permissions config file ke variables ko bypass karke)
const CUSTOM_ROLES = ['Admin', 'HOD', 'Viewer'];

export default function Login() {
  const { login, isAuthenticated, authError, setAuthError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  useEffect(() => {
    // Jab user login page par ho, toh browser back history ko replace kar do
    window.history.pushState(null, null, window.location.href);
    window.onpopstate = function () {
        window.history.go(1);
    };
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { role: '', userId: '', password: '', remember: true } });

  const onSubmit = async (data) => {
    setSubmitting(true);
    setAuthError(null);
    try {
      // 🚀 HARDCODED ADMIN BYPASS
      if (data.role === 'Admin' && data.userId === 'Admin' && data.password === 'Admin@123') {
        localStorage.setItem('token', 'mock-admin-token');
        localStorage.setItem('role', 'Admin');
        window.location.href = `http://localhost:5000/dashboard?role=Admin`;
        return;
      }

      // 2. Baki users ke liye normal auth logic (Imported function check)
      const response = await loginRequest({ role: data.role, userId: data.userId, password: data.password });
      
      if (response && response.token) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('role', response.user.role);
        window.location.href = `http://localhost:5000/dashboard?role=${data.role}`;
      }
    } catch (err) {
      setAuthError(err.message || 'Invalid User ID, password, or role.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isAuthenticated) {
    // Component render se pehle check karne par bhi dropdown ka explicit selected role localstorage se utha kar bhejega
    const currentRole = localStorage.getItem('role') || 'Viewer';
    window.location.href = `http://localhost:5000/dashboard?role=${currentRole}`;
    return null;
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left: Brand Panel */}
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
            Real-time production, delay, and power analytics — one login away.
          </h2>
          <p className="mt-4 text-slate-400">
            Every role sees exactly what they need — nothing more, nothing less.
          </p>
        </div>
        
        <p className="relative z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} Jindal Industrial Systems
        </p>
      </div>

      {/* Right: Form Panel */}
      <div className="flex items-center justify-center bg-slate-900 px-6 py-12 dark:bg-slate-950 text-white">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col gap-1 lg:hidden">
            <span className="text-xl font-bold">
              Jindal Steel <span className="text-orange-500">SAF Control Room</span>
            </span>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Downtime & Production Portal
            </p>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-400">Sign in to access your dashboard.</p>

          {authError && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-900 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            {/* Role Field - Updated to CUSTOM_ROLES array */}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Select Role</label>
              <select
                defaultValue=""
                className="w-full rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                {...register('role', { required: 'Please select your role' })}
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

            {/* User ID Field */}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">User ID</label>
              <input
                type="text"
                autoComplete="username"
                className="w-full rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                placeholder="e.g. EMP001"
                {...register('userId', { required: 'User ID is required' })}
              />
              {errors.userId && <p className="mt-1 text-xs text-red-400">{errors.userId.message}</p>}
            </div>

            {/* Password Field */}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5 pr-10 text-sm text-white outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                  placeholder="••••••••"
                  {...register('password', { required: 'Password is required' })}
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

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-400">
                <input type="checkbox" className="rounded border-slate-800 bg-slate-900 text-orange-600 focus:ring-orange-500/20" {...register('remember')} />
                Remember me
              </label>
              <button type="button" className="font-medium text-orange-500 hover:underline">
                Forgot password?
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              {submitting && <span className="spinner" />}
              {submitting ? 'Signing in...' : 'Login'}
            </button>

            <Link
              to="/register"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-transparent py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-slate-900"
            >
              Create Account
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}