import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getDemoAccounts } from '../services/authService';
import { LOGIN_ROLES } from '../config/permissions';

/**
 * MODIFIED: Login now collects Role (dropdown) + User ID + Password,
 * matching the enterprise login contract:
 *   { role: "Electrical User", userId: "EMP001", password: "password123" }
 * A "Create Account" button links to the new public /register page.
 * All existing behavior (remember me, show/hide password, loading state,
 * error messages, auto-redirect if already authenticated) is preserved.
 */
export default function Login() {
  const { login, isAuthenticated, authError, setAuthError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { role: '', userId: '', password: '', remember: true } });

  if (isAuthenticated) {
    return <Navigate to={location.state?.from?.pathname || '/dashboard'} replace />;
  }

  const onSubmit = async (values) => {
    setSubmitting(true);
    setAuthError(null);
    try {
      await login(values);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      // authError already set inside AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left: brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-700 p-10 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 -left-10 h-96 w-96 rounded-full bg-white/5" />
        <div className="relative z-10 flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-white/15">
            <ShieldCheck size={22} />
          </div>
          <span className="text-lg font-bold tracking-tight">PermitFlow</span>
        </div>
        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-bold leading-snug">
            Work permits, access control, and audit trails in one place.
          </h2>
          <p className="mt-4 text-brand-100">
            Every role sees exactly what they need — nothing more, nothing less.
          </p>
        </div>
        <p className="relative z-10 text-xs text-brand-100/70">
          © {new Date().getFullYear()} PermitFlow Industrial Systems
        </p>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center bg-white px-6 py-12 dark:bg-slate-950">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-white">
              <ShieldCheck size={20} />
            </div>
            <span className="text-lg font-bold">PermitFlow</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to access your dashboard.</p>

          {authError && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-500/10 dark:text-red-300">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="mb-1 block text-sm font-medium">Select Role</label>
              <select
                defaultValue=""
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900"
                {...register('role', { required: 'Please select your role' })}
              >
                <option value="" disabled>
                  Select Your Role
                </option>
                {LOGIN_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              {errors.role && <p className="mt-1 text-xs text-red-600">{errors.role.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">User ID</label>
              <input
                type="text"
                autoComplete="username"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900"
                placeholder="e.g. EMP001"
                {...register('userId', { required: 'User ID is required' })}
              />
              {errors.userId && <p className="mt-1 text-xs text-red-600">{errors.userId.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-10 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900"
                  placeholder="••••••••"
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <input type="checkbox" className="rounded border-slate-300" {...register('remember')} />
                Remember me
              </label>
              <button type="button" className="font-medium text-brand-600 hover:underline">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
            >
              {submitting && <span className="spinner" />}
              {submitting ? 'Signing in...' : 'Login'}
            </button>

            <Link
              to="/register"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              Create Account
            </Link>
          </form>

          <details className="mt-6 rounded-lg border border-slate-200 p-3 text-xs text-slate-500 dark:border-slate-800">
            <summary className="cursor-pointer font-medium text-slate-600 dark:text-slate-300">
              Demo credentials (all roles)
            </summary>
            <ul className="mt-2 space-y-1">
              {getDemoAccounts().map((u) => (
                <li key={u.userId}>
                  <span className="font-medium">{u.role}:</span> {u.userId} / Passw0rd! (Admin: Admin@123)
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </div>
  );
}
