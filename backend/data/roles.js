// Mirrors src/config/permissions.js ROLES on the frontend - keep in sync.
export const ROLES = {
  ADMIN: 'Admin',
  AREA_INCHARGE: 'Area Incharge',
  CONTRACTOR: 'Contractor',
  ELECTRICAL_USER: 'Electrical User',
  INSTRUMENTATION_USER: 'Instrumentation User',
  MAINTENANCE_USER: 'Maintenance User',
  MECHANICAL_USER: 'Mechanical User',
  SAFETY_OFFICER: 'Safety Officer',
  SECURITY: 'Security',
};

export const ROLE_VALUES = Object.values(ROLES);

// Mirrors src/config/permissions.js PAGES on the frontend - keep in sync.
export const PAGES = {
  DASHBOARD: 'dashboard',
  PERMITS: 'permits',
  CREATE_PERMIT: 'create-permit',
  REPORTS: 'reports',
  AUDIT_TRAIL: 'audit-trail',
  ADMIN_USERS: 'admin-users',
  MASTER_DATA: 'master-data',
  MAIL_SETTINGS: 'mail-settings',
  PENDING_REQUESTS: 'pending-requests',
  CREATE_USER: 'create-user',
  ROLES_PERMISSIONS: 'roles-permissions',
};

// Mirrors src/config/permissions.js ACCOUNT_STATUS on the frontend.
export const ACCOUNT_STATUS = {
  PENDING: 'Pending Approval',
  ACTIVE: 'Active',
  REJECTED: 'Rejected',
  INACTIVE: 'Inactive',
  LOCKED: 'Locked',
};

export const ACCOUNT_STATUS_VALUES = Object.values(ACCOUNT_STATUS);

// Roles selectable on the public self-registration form (Admin excluded —
// the only Admin account is created by data/seedAdmin.js).
export const REGISTRABLE_ROLES = ROLE_VALUES.filter((r) => r !== ROLES.ADMIN);

export const permissions = {
  [ROLES.ADMIN]: Object.values(PAGES),
  [ROLES.AREA_INCHARGE]: [PAGES.DASHBOARD, PAGES.PERMITS, PAGES.CREATE_PERMIT, PAGES.REPORTS],
  [ROLES.CONTRACTOR]: [PAGES.DASHBOARD, PAGES.PERMITS, PAGES.CREATE_PERMIT],
  [ROLES.ELECTRICAL_USER]: [PAGES.DASHBOARD, PAGES.PERMITS, PAGES.CREATE_PERMIT],
  [ROLES.INSTRUMENTATION_USER]: [PAGES.DASHBOARD, PAGES.PERMITS, PAGES.CREATE_PERMIT],
  [ROLES.MAINTENANCE_USER]: [PAGES.DASHBOARD, PAGES.PERMITS, PAGES.CREATE_PERMIT],
  [ROLES.MECHANICAL_USER]: [PAGES.DASHBOARD, PAGES.PERMITS, PAGES.CREATE_PERMIT],
  [ROLES.SAFETY_OFFICER]: [PAGES.DASHBOARD, PAGES.PERMITS, PAGES.REPORTS, PAGES.AUDIT_TRAIL],
  [ROLES.SECURITY]: [PAGES.DASHBOARD, PAGES.PERMITS],
};

export function canRoleAccess(role, pageKey) {
  if (role === ROLES.ADMIN) return true;
  return (permissions[role] || []).includes(pageKey);
}
