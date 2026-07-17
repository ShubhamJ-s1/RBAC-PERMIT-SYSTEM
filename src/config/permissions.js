// 👥 3 Active Roles in your current login page
export const ROLES = {
  ADMIN: 'Admin',
  HOD: 'HOD',        // 👈 Area Incharge ki jagah ab 'HOD' hai
  VIEWER: 'Viewer',  // 👈 Viewer Role
};

// 🖥️ Pages/Permission Keys (aligned with your current dashboard features)
export const PAGES = {
  DASHBOARD: 'dashboard',
  PERMITS: 'permits',
  CREATE_PERMIT: 'create-permit',
  REPORTS: 'reports',
  AUDIT_TRAIL: 'audit-trail',       // 👈 Wapas add kiya crash bachane ke liye
  ADMIN_USERS: 'admin-users',       // 👈 Wapas add kiya
  MASTER_DATA: 'master-data',       // 👈 Wapas add kiya
  MAIL_SETTINGS: 'mail-settings',   // 👈 Wapas add kiya
  PENDING_REQUESTS: 'pending-requests',
  CREATE_USER: 'create-user',
  ROLES_PERMISSIONS: 'roles-permissions',
  
  // Industrial Control Hub Features
  TARGET_SETTINGS: 'target-settings',   
  MANUAL_ENTRY: 'manual-entry',         
  BULK_INGESTION: 'bulk-ingestion',
};

// 🎨 Sidebar & Metadata details (icons match Lucide-react pack)
export const PAGE_META = {
  [PAGES.DASHBOARD]: { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
  [PAGES.PERMITS]: { label: 'Permits', path: '/permits', icon: 'FileText' },
  [PAGES.CREATE_PERMIT]: { label: 'Create Permit', path: '/permits/create', icon: 'FilePlus' },
  [PAGES.REPORTS]: { label: 'Reports', path: '/reports', icon: 'BarChart3' },
  [PAGES.AUDIT_TRAIL]: { label: 'Audit Trail', path: '/audit-trail', icon: 'History' },
  [PAGES.ADMIN_USERS]: { label: 'User Management', path: '/admin/users', icon: 'Users' },
  [PAGES.MASTER_DATA]: { label: 'Master Data', path: '/admin/master-data', icon: 'Database' },
  [PAGES.MAIL_SETTINGS]: { label: 'Settings', path: '/admin/mail-settings', icon: 'Mail' },
  [PAGES.PENDING_REQUESTS]: { label: 'Pending Requests', path: '/admin/pending-requests', icon: 'ClipboardList' },
  [PAGES.CREATE_USER]: { label: 'Create User', path: '/admin/create-user', icon: 'UserPlus' },
  [PAGES.ROLES_PERMISSIONS]: { label: 'Roles & Permissions', path: '/admin/roles-permissions', icon: 'Lock' },
  
  // Industrial Features
  [PAGES.TARGET_SETTINGS]: { label: 'Target Settings Hub', path: '/target_settings', icon: 'Crosshair' },
  [PAGES.MANUAL_ENTRY]: { label: 'Manual Shift Entry', path: '/data_entry', icon: 'Keyboard' },
  [PAGES.BULK_INGESTION]: { label: 'Bulk Ingestion', path: '/bulk_upload', icon: 'UploadCloud' },
};

// Roles selectable on the LOGIN form
export const LOGIN_ROLES = Object.values(ROLES);

// Roles selectable on the PUBLIC self-registration form (Admin is excluded)
export const REGISTRABLE_ROLES = Object.values(ROLES).filter((r) => r !== ROLES.ADMIN);

// Account lifecycle statuses
export const ACCOUNT_STATUS = {
  PENDING: 'Pending Approval',
  ACTIVE: 'Active',
  REJECTED: 'Rejected',
  INACTIVE: 'Inactive',
  LOCKED: 'Locked',
};

// 🔐 THE PERMISSION MATRIX (ADMIN, HOD, VIEWER)
export const permissions = {
  // 1. ADMIN: Sabhi page keys ka access
  [ROLES.ADMIN]: [
    PAGES.DASHBOARD,
    PAGES.PERMITS,
    PAGES.CREATE_PERMIT,
    PAGES.REPORTS,
    PAGES.AUDIT_TRAIL,
    PAGES.ADMIN_USERS,
    PAGES.MASTER_DATA,
    PAGES.MAIL_SETTINGS,
    PAGES.PENDING_REQUESTS,
    PAGES.CREATE_USER,
    PAGES.ROLES_PERMISSIONS,
    PAGES.TARGET_SETTINGS,
    PAGES.MANUAL_ENTRY,
    PAGES.BULK_INGESTION,
  ],

  // 2. HOD: Limited operational controls
  [ROLES.HOD]: [
    PAGES.DASHBOARD,
    PAGES.PERMITS,
    PAGES.CREATE_PERMIT,
    PAGES.REPORTS,
    PAGES.TARGET_SETTINGS, 
    PAGES.MANUAL_ENTRY,
    PAGES.BULK_INGESTION,
  ],

  // 3. VIEWER: Only read-only view
  [ROLES.VIEWER]: [
    PAGES.DASHBOARD,
    PAGES.REPORTS,
  ],
};

// Pages that Admin must ALWAYS retain to prevent lockouts
const ADMIN_LOCKED_PAGES = [PAGES.ADMIN_USERS, PAGES.DASHBOARD];

/**
 * Returns true if the given role can access the given page key.
 */
export function canRoleAccess(role, pageKey) {
  if (!role) return false;
  if (role === ROLES.ADMIN) return true; // Admin has master access
  const allowed = permissions[role] || [];
  return allowed.includes(pageKey);
}

/**
 * Returns the ordered list of page keys a role is allowed to see (used for sidebar rendering)
 */
export function getAccessiblePages(role) {
  if (role === ROLES.ADMIN) {
    const all = new Set([...permissions[ROLES.ADMIN], ...ADMIN_LOCKED_PAGES]);
    return Object.values(PAGES).filter((p) => all.has(p));
  }
  return permissions[role] || [];
}