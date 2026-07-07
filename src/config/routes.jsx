import { lazy } from 'react';
import { PAGES, PAGE_META, permissions, ROLES } from './permissions';

// Lazy-loaded page components (code-splitting per route).
const Dashboard = lazy(() => import('../pages/Dashboard.jsx'));
const Permits = lazy(() => import('../pages/Permits.jsx'));
const CreatePermit = lazy(() => import('../pages/CreatePermit.jsx'));
const Reports = lazy(() => import('../pages/Reports.jsx'));
const AuditTrail = lazy(() => import('../pages/AuditTrail.jsx'));
const AdminUsers = lazy(() => import('../pages/AdminUsers.jsx'));
const MasterData = lazy(() => import('../pages/MasterData.jsx'));
const MailSettings = lazy(() => import('../pages/MailSettings.jsx'));
const PendingRequests = lazy(() => import('../pages/PendingRequests.jsx'));
const CreateUser = lazy(() => import('../pages/CreateUser.jsx'));
const RolesPermissions = lazy(() => import('../pages/RolesPermissions.jsx'));

/**
 * Centralized route table. Each entry's `roles` is derived automatically
 * from config/permissions.js so there is only ONE place to edit access
 * rules. `pageKey` is what RoleBasedRoute checks against the logged-in
 * user's role at render time (source of truth, not just documentation).
 */
function rolesFor(pageKey) {
  return Object.entries(permissions)
    .filter(([, pages]) => pages.includes(pageKey))
    .map(([role]) => role)
    .concat(ROLES.ADMIN); // Admin implicitly has access to every route.
}

export const routes = [
  { pageKey: PAGES.DASHBOARD, path: PAGE_META[PAGES.DASHBOARD].path, component: Dashboard, roles: rolesFor(PAGES.DASHBOARD) },
  { pageKey: PAGES.PERMITS, path: PAGE_META[PAGES.PERMITS].path, component: Permits, roles: rolesFor(PAGES.PERMITS) },
  { pageKey: PAGES.CREATE_PERMIT, path: PAGE_META[PAGES.CREATE_PERMIT].path, component: CreatePermit, roles: rolesFor(PAGES.CREATE_PERMIT) },
  { pageKey: PAGES.REPORTS, path: PAGE_META[PAGES.REPORTS].path, component: Reports, roles: rolesFor(PAGES.REPORTS) },
  { pageKey: PAGES.AUDIT_TRAIL, path: PAGE_META[PAGES.AUDIT_TRAIL].path, component: AuditTrail, roles: rolesFor(PAGES.AUDIT_TRAIL) },
  { pageKey: PAGES.ADMIN_USERS, path: PAGE_META[PAGES.ADMIN_USERS].path, component: AdminUsers, roles: rolesFor(PAGES.ADMIN_USERS) },
  { pageKey: PAGES.MASTER_DATA, path: PAGE_META[PAGES.MASTER_DATA].path, component: MasterData, roles: rolesFor(PAGES.MASTER_DATA) },
  { pageKey: PAGES.MAIL_SETTINGS, path: PAGE_META[PAGES.MAIL_SETTINGS].path, component: MailSettings, roles: rolesFor(PAGES.MAIL_SETTINGS) },
  { pageKey: PAGES.PENDING_REQUESTS, path: PAGE_META[PAGES.PENDING_REQUESTS].path, component: PendingRequests, roles: rolesFor(PAGES.PENDING_REQUESTS) },
  { pageKey: PAGES.CREATE_USER, path: PAGE_META[PAGES.CREATE_USER].path, component: CreateUser, roles: rolesFor(PAGES.CREATE_USER) },
  { pageKey: PAGES.ROLES_PERMISSIONS, path: PAGE_META[PAGES.ROLES_PERMISSIONS].path, component: RolesPermissions, roles: rolesFor(PAGES.ROLES_PERMISSIONS) },
];
