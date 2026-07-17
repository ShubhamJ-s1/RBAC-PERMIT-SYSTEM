import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { UserPlus } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
import { createUserByAdmin } from '../services/adminService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { LOGIN_ROLES } from '../config/permissions';
import { isValidEmail, isValidPhone, isStrongPassword, PASSWORD_HINT } from '../utils/validators';

/**
 * CreateUser.jsx
 * Admin-only. Unlike the public Register page, this creates the account
 * as Active immediately (no approval step) and allows every role,
 * including Admin.
 */
export default function CreateUser() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { username: '', email: '', phone: '', role: '', password: '' } });

  const onSubmit = async (values) => {
    setFormError(null);
    setSubmitting(true);
    try {
      const created = await createUserByAdmin(values, user.name);
      showToast(`${created.username} created and activated as ${created.role}.`, 'success');
      reset();
    } catch (err) {
      setFormError(err.message || 'Could not create the user.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell
      title="Create User"
      description="Create a new account that is Active immediately — no approval required."
      icon={UserPlus}
    >
      {formError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-500/10 dark:text-red-300">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="grid max-w-xl gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Username</label>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            {...register('username', { required: 'Username is required' })}
          />
          {errors.username && <p className="mt-1 text-xs text-red-600">{errors.username.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input
            type="email"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            {...register('email', { required: 'Email is required', validate: (v) => isValidEmail(v) || 'Enter a valid email' })}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Phone Number</label>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            {...register('phone', { required: 'Phone is required', validate: (v) => isValidPhone(v) || 'Enter a valid phone number' })}
          />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Role</label>
          <select
            defaultValue=""
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            {...register('role', { required: 'Please select a role' })}
          >
            <option value="" disabled>
              Select Role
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
          <label className="mb-1 block text-sm font-medium">Password</label>
          <input
            type="password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            {...register('password', { required: 'Password is required', validate: (v) => isStrongPassword(v) || PASSWORD_HINT })}
          />
          {errors.password ? (
            <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
          ) : (
            <p className="mt-1 text-xs text-slate-400">{PASSWORD_HINT}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-fit items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-70"
        >
          {submitting && <span className="spinner" />}
          {submitting ? 'Creating...' : 'Create User'}
        </button>
      </form>
    </PageShell>
  );
}
