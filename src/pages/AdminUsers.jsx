import { useEffect, useMemo, useState } from 'react';
import { Users, Plus, KeyRound, Trash2, Lock, Unlock, PowerOff, Power, Eye, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageShell from '../components/PageShell.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { TableSkeleton } from '../components/LoadingSkeleton.jsx';
import { ROLES, ACCOUNT_STATUS } from '../config/permissions';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  fetchAllUsers,
  updateUser,
  deleteUser,
  resetPassword,
  setLocked,
  setActive,
} from '../services/adminService';

const STATUS_STYLES = {
  [ACCOUNT_STATUS.ACTIVE]: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  [ACCOUNT_STATUS.INACTIVE]: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
  [ACCOUNT_STATUS.LOCKED]: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
};

/**
 * MODIFIED: User Management (formerly a static "Admin Users" mock table).
 * Now backed by services/adminService.js, which reads/writes the shared
 * mockDb so changes here are reflected immediately on Pending Requests /
 * Login. Adds: activate/deactivate, lock/unlock, view details, reset
 * password, delete, and change-role — everything requested in section 9
 * of the spec ("User Management").
 */
export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [viewing, setViewing] = useState(null); // user being viewed in details modal
  const [dialog, setDialog] = useState(null); // confirm dialog config

  const load = async () => {
    setLoading(true);
    const data = await fetchAllUsers();
    setUsers(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q)
    );
  }, [users, query]);

  const changeRole = async (id, role) => {
    await updateUser(id, { role }, currentUser?.name);
    showToast('Role updated.', 'success');
    load();
  };

  const doResetPassword = (u) => {
    setDialog({
      title: 'Reset password',
      message: `Send a new temporary password for ${u.username}?`,
      confirmLabel: 'Reset password',
      onConfirm: async () => {
        await resetPassword(u.id, 'Temp@' + Math.random().toString(36).slice(2, 8), currentUser?.name);
        showToast(`Password reset for ${u.username}.`, 'success');
        load();
      },
    });
  };

  const toggleLock = (u) => {
    const locking = u.status !== ACCOUNT_STATUS.LOCKED;
    setDialog({
      title: locking ? 'Lock account' : 'Unlock account',
      message: `${locking ? 'Lock' : 'Unlock'} ${u.username}'s account?`,
      confirmLabel: locking ? 'Lock account' : 'Unlock account',
      tone: locking ? 'red' : 'brand',
      onConfirm: async () => {
        await setLocked(u.id, locking, currentUser?.name);
        showToast(`Account ${locking ? 'locked' : 'unlocked'}.`, 'success');
        load();
      },
    });
  };

  const toggleActive = (u) => {
    const deactivating = u.status === ACCOUNT_STATUS.ACTIVE;
    setDialog({
      title: deactivating ? 'Deactivate account' : 'Activate account',
      message: `${deactivating ? 'Deactivate' : 'Activate'} ${u.username}'s account?`,
      confirmLabel: deactivating ? 'Deactivate' : 'Activate',
      tone: deactivating ? 'red' : 'brand',
      onConfirm: async () => {
        await setActive(u.id, !deactivating, currentUser?.name);
        showToast(`Account ${deactivating ? 'deactivated' : 'activated'}.`, 'success');
        load();
      },
    });
  };

  const removeUser = (u) => {
    setDialog({
      title: 'Delete user',
      message: `Permanently delete ${u.username}? This cannot be undone.`,
      confirmLabel: 'Delete',
      tone: 'red',
      onConfirm: async () => {
        await deleteUser(u.id);
        showToast('User deleted.', 'success');
        load();
      },
    });
  };

  return (
    <PageShell title="User Management" description="Create users, assign roles, and manage account access." icon={Users}>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, role..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <Link
          to="/admin/create-user"
          className="flex w-fit items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus size={16} /> Add User
        </Link>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-400 dark:border-slate-800">
              <th className="pb-2 font-medium">Username</th>
              <th className="pb-2 font-medium">Email</th>
              <th className="pb-2 font-medium">Role</th>
              <th className="pb-2 font-medium">Status</th>
              <th className="pb-2 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                <td className="py-3 font-medium">{u.username}</td>
                <td className="py-3 text-slate-500">{u.email}</td>
                <td className="py-3">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    className="rounded-md border border-slate-300 bg-transparent px-2 py-1 text-xs dark:border-slate-700"
                  >
                    {Object.values(ROLES).map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[u.status] || ''}`}>
                    {u.status}
                  </span>
                </td>
                <td className="py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => setViewing(u)}
                      title="View details"
                      className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => doResetPassword(u)}
                      title="Reset password"
                      className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                    >
                      <KeyRound size={16} />
                    </button>
                    <button
                      onClick={() => toggleLock(u)}
                      title={u.status === ACCOUNT_STATUS.LOCKED ? 'Unlock account' : 'Lock account'}
                      className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                    >
                      {u.status === ACCOUNT_STATUS.LOCKED ? <Unlock size={16} /> : <Lock size={16} />}
                    </button>
                    <button
                      onClick={() => toggleActive(u)}
                      title={u.status === ACCOUNT_STATUS.ACTIVE ? 'Deactivate' : 'Activate'}
                      className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                    >
                      {u.status === ACCOUNT_STATUS.ACTIVE ? <PowerOff size={16} /> : <Power size={16} />}
                    </button>
                    <button
                      onClick={() => removeUser(u)}
                      title="Delete user"
                      className="rounded-md p-2 text-red-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">
                  No users match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {viewing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 px-4" onClick={() => setViewing(null)}>
          <div
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-3 font-semibold">User Details</h3>
            <dl className="space-y-2 text-sm">
              {[
                ['Username', viewing.username],
                ['Email', viewing.email],
                ['Phone', viewing.phone],
                ['Role', viewing.role],
                ['Status', viewing.status],
                ['Registered', new Date(viewing.registrationDate).toLocaleString()],
                ['Approved By', viewing.approvedBy || '—'],
                ['Last Login', viewing.lastLogin ? new Date(viewing.lastLogin).toLocaleString() : 'Never'],
                ['Created By', viewing.createdBy || '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-slate-400">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <button
              onClick={() => setViewing(null)}
              className="mt-4 w-full rounded-lg bg-slate-100 py-2 text-sm font-medium hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {dialog && <ConfirmDialog {...dialog} onClose={() => setDialog(null)} />}
    </PageShell>
  );
}
