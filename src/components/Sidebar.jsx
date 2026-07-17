import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  FilePlus,
  BarChart3,
  History,
  Users,
  Database,
  Mail,
  ClipboardList,
  UserPlus,
  Lock,
  ShieldCheck,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { usePermission } from '../hooks/usePermission';
import { PAGE_META } from '../config/permissions';
import { useAuth } from '../hooks/useAuth';

const ICONS = {
  LayoutDashboard,
  FileText,
  FilePlus,
  BarChart3,
  History,
  Users,
  Database,
  Mail,
  ClipboardList,
  UserPlus,
  Lock,
};

export default function Sidebar({ collapsed, onToggle }) {
  const { accessiblePages } = usePermission();
  const { role } = useAuth();

  return (
    <aside
      className={`flex h-screen flex-col border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 ${
        collapsed ? 'w-[76px]' : 'w-64'
      }`}
    >
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-4 dark:border-slate-800">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-600 text-white">
          <ShieldCheck size={20} />
        </div>
        {!collapsed && (
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight">PermitFlow</p>
            <p className="text-[11px] text-slate-400">{role}</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-4">
        {accessiblePages.map((pageKey) => {
          const meta = PAGE_META[pageKey];
          if (!meta) return null;
          const Icon = ICONS[meta.icon] || FileText;
          return (
            <NavLink
              key={pageKey}
              to={meta.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-100'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
              title={collapsed ? meta.label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{meta.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <button
        onClick={onToggle}
        className="flex items-center justify-center gap-2 border-t border-slate-200 py-3 text-slate-400 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
      >
        {collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
      </button>
    </aside>
  );
}
