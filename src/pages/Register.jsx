import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { registerRequest } from '../services/authService';
import { notifyAdminOfNewRegistration } from '../services/adminService';
import { REGISTRABLE_ROLES } from '../config/permissions';
import { isValidEmail, isValidPhone, isStrongPassword, PASSWORD_HINT } from '../utils/validators';

/**
 * Register.jsx
 * Public self-registration page. Matches the Login page's visual theme
 * (same split brand panel / form layout). Admin is intentionally NOT in
 * the role dropdown — see REGISTRABLE_ROLES in config/permissions.js.
 * On success the account is created with status "Pending Approval" and
 * cannot log in until an Admin approves it on the Pending Requests page.
 */
export default function Register() {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: { username: '', email: '', phone: '', role: '', password: '', confirmPassword: '' },
  });

  const password = watch('password');

  const onSubmit = async (values) => {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const { user } = await registerRequest(values);
      await notifyAdminOfNewRegistration(user);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left: brand panel — identical to Login for a consistent theme */}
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
          <h2 className="text-3xl font-bold leading-snug">Request access to PermitFlow.</h2>
          <p className="mt-4 text-brand-100">
            New accounts are reviewed by an administrator before activation.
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

          {submitted ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200">
              <div className="mb-2 flex items-center gap-2 font-semibold">
                <CheckCircle2 size={18} /> Registration submitted
              </div>
              <p>
                Your registration request has been submitted successfully and is awaiting
                administrator approval.
              </p>
              <Link to="/login" className="mt-4 inline-block font-medium text-brand-700 hover:underline dark:text-brand-300">
                Back to Login
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
              <p className="mt-1 text-sm text-slate-500">
                Fill in your details to request access.
              </p>

              {submitError && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-500/10 dark:text-red-300">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
                <div>
                  <label className="mb-1 block text-sm font-medium">Username</label>
                  <input
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900"
                    placeholder="e.g. j.doe"
                    {...register('username', { required: 'Username is required', minLength: { value: 3, message: 'At least 3 characters' } })}
                  />
                  {errors.username && <p className="mt-1 text-xs text-red-600">{errors.username.message}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Email</label>
                  <input
                    type="email"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900"
                    placeholder="you@company.com"
                    {...register('email', {
                      required: 'Email is required',
                      validate: (v) => isValidEmail(v) || 'Enter a valid email address',
                    })}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Phone Number</label>
                  <input
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900"
                    placeholder="+91 98765 43210"
                    {...register('phone', {
                      required: 'Phone number is required',
                      validate: (v) => isValidPhone(v) || 'Enter a valid phone number',
                    })}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Role</label>
                  <select
                    defaultValue=""
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900"
                    {...register('role', { required: 'Please select a role' })}
                  >
                    <option value="" disabled>
                      Select Your Role
                    </option>
                    {/* Admin intentionally omitted - see REGISTRABLE_ROLES */}
                    {REGISTRABLE_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  {errors.role && <p className="mt-1 text-xs text-red-600">{errors.role.message}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Create Password</label>
                  <input
                    type="password"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900"
                    placeholder="••••••••"
                    {...register('password', {
                      required: 'Password is required',
                      validate: (v) => isStrongPassword(v) || PASSWORD_HINT,
                    })}
                  />
                  {errors.password ? (
                    <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                  ) : (
                    <p className="mt-1 text-xs text-slate-400">{PASSWORD_HINT}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Confirm Password</label>
                  <input
                    type="password"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900"
                    placeholder="••••••••"
                    {...register('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: (v) => v === password || 'Passwords do not match',
                    })}
                  />
                  {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
                </div>

                <div className="flex gap-3 pt-1">
                  <Link
                    to="/login"
                    className="flex flex-1 items-center justify-center rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-70"
                  >
                    {submitting && <span className="spinner" />}
                    {submitting ? 'Submitting...' : 'Register'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
