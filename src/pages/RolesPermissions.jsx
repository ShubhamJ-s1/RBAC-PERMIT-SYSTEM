import { Lock, Check, Minus } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
import { ROLES, PAGES, PAGE_META, canRoleAccess } from '../config/permissions';

/**
 * RolesPermissions.jsx
 * Renders the SAME matrix from config/permissions.js as a read-only table
 * (mirrors the original "Page Access Permissions" screenshot this whole
 * system was built from). Nothing here is hardcoded — every cell calls
 * canRoleAccess(), so editing config/permissions.js is reflected here
 * automatically.
 */
export default function RolesPermissions() {
  const roleList = Object.values(ROLES);
  const pageList = Object.values(PAGES);

  return (
    <PageShell
      title="Roles & Permissions"
      description="Read-only view of the centralized permission matrix (config/permissions.js)."
      icon={Lock}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-400 dark:border-slate-800">
              <th className="pb-2 pr-4 font-medium">Role</th>
              {pageList.map((p) => (
                <th key={p} className="whitespace-nowrap pb-2 pr-4 text-center font-medium">
                  {PAGE_META[p]?.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roleList.map((role) => (
              <tr key={role} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                <td className="py-3 pr-4 font-medium">{role}</td>
                {pageList.map((p) => (
                  <td key={p} className="py-3 pr-4 text-center">
                    {canRoleAccess(role, p) ? (
                      <Check size={16} className="mx-auto text-emerald-500" />
                    ) : (
                      <Minus size={16} className="mx-auto text-slate-300 dark:text-slate-700" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-slate-400">
        To change access rules, edit the <code>permissions</code> object in{' '}
        <code>src/config/permissions.js</code> — every route, sidebar link, and this page update automatically.
      </p>
    </PageShell>
  );
}
