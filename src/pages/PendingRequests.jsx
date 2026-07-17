import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Search, Eye, Check, X, ChevronLeft, ChevronRight } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { TableSkeleton } from '../components/LoadingSkeleton.jsx';
import { fetchPendingRequests, approveUser, rejectUser } from '../services/adminService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { REGISTRABLE_ROLES } from '../config/permissions';

const PAGE_SIZE = 5;

export default function PendingRequests() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [sortKey, setSortKey] = useState('registrationDate');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null); // request object for the View modal
  const [dialog, setDialog] = useState(null); // { type: 'approve' | 'reject', request }

  const load = async () => {
    setLoading(true);
    const data = await fetchPendingRequests();
    setRequests(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    let rows = requests;
    if (roleFilter !== 'All') rows = rows.filter((r) => r.role === roleFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(
        (r) => r.username.toLowerCase().includes(q) || r.email.toLowerCase().includes(q) || r.phone.includes(q)
      );
    }
    rows = [...rows].sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (a[sortKey] < b[sortKey]) return -1 * dir;
      if (a[sortKey] > b[sortKey]) return 1 * dir;
      return 0;
    });
    return rows;
  }, [requests, search, roleFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const handleApprove = async (request) => {
    await approveUser(request.id, user.name);
    showToast(`${request.username} approved and notified by email.`, 'success');
    load();
  };

  const handleReject = async (request, reason) => {
    await rejectUser(request.id, reason, user.name);
    showToast(`${request.username}'s request was rejected.`, 'info');
    load();
  };

  return (
    <PageShell
      title="Pending Registration Requests"
      description="Review, approve, or reject accounts awaiting activation."
      icon={ClipboardList}
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search username, email, or phone..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="All">All Roles</option>
          {REGISTRABLE_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">No pending requests match your filters.</p>
      ) : (
        <>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 dark:border-slate-800">
                {[
                  ['username', 'Username'],
                  ['email', 'Email'],
                  ['phone', 'Phone Number'],
                  ['role', 'Requested Role'],
                  ['registrationDate', 'Registration Date'],
                  ['status', 'Status'],
                ].map(([key, label]) => (
                  <th key={key} className="cursor-pointer select-none pb-2 font-medium" onClick={() => toggleSort(key)}>
                    {label} {sortKey === key ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </th>
                ))}
                <th className="pb-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                  <td className="py-3 font-medium">{r.username}</td>
                  <td className="py-3 text-slate-500">{r.email}</td>
                  <td className="py-3 text-slate-500">{r.phone}</td>
                  <td className="py-3">{r.role}</td>
                  <td className="py-3 text-slate-500">{new Date(r.registrationDate).toLocaleString()}</td>
                  <td className="py-3">
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setViewing(r)}
                        title="View"
                        className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => setDialog({ type: 'approve', request: r })}
                        title="Approve"
                        className="rounded-md p-2 text-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-500/10"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={() => setDialog({ type: 'reject', request: r })}
                        title="Reject"
                        className="rounded-md p-2 text-red-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
            <span>
              Page {page} of {totalPages} · {filtered.length} request{filtered.length !== 1 ? 's' : ''}
            </span>
            <div className="flex gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-md p-1.5 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-md p-1.5 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* View details modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 px-4" onClick={() => setViewing(null)}>
          <div
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-3 font-semibold">Request Details</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-400">Username</dt><dd>{viewing.username}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">Email</dt><dd>{viewing.email}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">Phone</dt><dd>{viewing.phone}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">Requested Role</dt><dd>{viewing.role}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">Registered</dt><dd>{new Date(viewing.registrationDate).toLocaleString()}</dd></div>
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

      {dialog?.type === 'approve' && (
        <ConfirmDialog
          title="Approve this account?"
          message={`${dialog.request.username} will be able to log in immediately as ${dialog.request.role}.`}
          confirmLabel="Approve"
          onConfirm={() => handleApprove(dialog.request)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'reject' && (
        <ConfirmDialog
          title="Reject this request?"
          message={`${dialog.request.username} will not be able to log in.`}
          confirmLabel="Reject"
          tone="red"
          withReason
          reasonLabel="Rejection reason (optional)"
          onConfirm={(reason) => handleReject(dialog.request, reason)}
          onClose={() => setDialog(null)}
        />
      )}
    </PageShell>
  );
}
