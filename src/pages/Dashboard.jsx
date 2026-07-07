import { FileText, FilePlus, ShieldCheck, Clock, Users, AlertTriangle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePermission } from '../hooks/usePermission';
import PermissionGuard from '../components/PermissionGuard.jsx';
import { ROLES } from '../config/permissions';

const STAT_CARDS = [
  { key: 'openPermits', label: 'Open Permits', value: 24, icon: FileText, tone: 'brand' },
  { key: 'pendingApprovals', label: 'Pending Approvals', value: 6, icon: Clock, tone: 'amber' },
  { key: 'activeUsers', label: 'Active Users', value: 42, icon: Users, tone: 'emerald', page: 'admin-users' },
  { key: 'incidents', label: 'Open Incidents', value: 2, icon: AlertTriangle, tone: 'red', page: 'audit-trail' },
];

const TONE_CLASSES = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
  red: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300',
};

const ROLE_WELCOME = {
  [ROLES.ADMIN]: 'You have full administrative access to every module.',
  [ROLES.AREA_INCHARGE]: 'Review and approve permits raised within your area.',
  [ROLES.CONTRACTOR]: 'Track your active work orders and raise new permits.',
  [ROLES.ELECTRICAL_USER]: 'Manage electrical work permits assigned to you.',
  [ROLES.INSTRUMENTATION_USER]: 'Manage instrumentation work permits assigned to you.',
  [ROLES.MAINTENANCE_USER]: 'Manage maintenance work permits assigned to you.',
  [ROLES.MECHANICAL_USER]: 'Manage mechanical work permits assigned to you.',
  [ROLES.SAFETY_OFFICER]: 'Monitor safety compliance, incidents, and audit trails.',
  [ROLES.SECURITY]: 'Verify permits at the gate before granting site access.',
};

export default function Dashboard() {
  const { user, role } = useAuth();
  const { accessiblePages } = usePermission();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">Welcome back, {user?.name?.split(' ')[0]} 👋</h2>
        <p className="text-sm text-slate-500">{ROLE_WELCOME[role] || 'Here is your workspace overview.'}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const body = (
            <div
              key={card.key}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className={`mb-3 grid h-10 w-10 place-items-center rounded-lg ${TONE_CLASSES[card.tone]}`}>
                <Icon size={20} />
              </div>
              <p className="text-2xl font-bold">{card.value}</p>
              <p className="text-sm text-slate-500">{card.label}</p>
            </div>
          );
          return card.page ? (
            <PermissionGuard key={card.key} pageKey={card.page}>
              {body}
            </PermissionGuard>
          ) : (
            body
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck size={16} className="text-brand-600" /> Your accessible modules
        </h3>
        <div className="flex flex-wrap gap-2">
          {accessiblePages.map((p) => (
            <span
              key={p}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {p}
            </span>
          ))}
        </div>
      </div>

      <PermissionGuard pageKey="create-permit">
        <button className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
          <FilePlus size={16} /> Create New Permit
        </button>
      </PermissionGuard>
    </div>
  );
}
