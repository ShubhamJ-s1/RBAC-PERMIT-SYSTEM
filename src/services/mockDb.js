import { ROLES, ACCOUNT_STATUS } from '../config/permissions';

/**
 * services/mockDb.js
 * -----------------------------------------------------------------------
 * A tiny in-memory "database" used ONLY when USE_MOCK = true in
 * authService.js. It lets the full registration -> pending -> approve/
 * reject -> login lifecycle be demoed end-to-end in the browser with no
 * backend running, using the exact same shapes the real MongoDB-backed
 * API returns (see backend/models/User.js).
 *
 * This module is a singleton (module-level array), so changes made on one
 * page (e.g. approving a user on Pending Requests) are immediately visible
 * on another (e.g. that user now appears Active in User Management, and
 * can log in). State resets on a full page reload — that's expected for a
 * mock; swap USE_MOCK to false and point at the real backend for
 * persistence across reloads.
 * -----------------------------------------------------------------------
 */

let nextId = 100;
const genId = () => `u${nextId++}`;

/** Seed accounts — one per role, all pre-Active so the demo logins keep working. */
export const mockUsers = [
  { id: 'u1', username: 'admin', email: 'admin@permitflow.com', phone: '+91 90000 00001', password: 'Admin@123', role: ROLES.ADMIN, status: ACCOUNT_STATUS.ACTIVE },
  { id: 'u2', username: 'incharge', email: 'incharge@permitflow.com', phone: '+91 90000 00002', password: 'Passw0rd!', role: ROLES.AREA_INCHARGE, status: ACCOUNT_STATUS.ACTIVE },
  { id: 'u3', username: 'contractor', email: 'contractor@permitflow.com', phone: '+91 90000 00003', password: 'Passw0rd!', role: ROLES.CONTRACTOR, status: ACCOUNT_STATUS.ACTIVE },
  { id: 'u4', username: 'electrical', email: 'electrical@permitflow.com', phone: '+91 90000 00004', password: 'Passw0rd!', role: ROLES.ELECTRICAL_USER, status: ACCOUNT_STATUS.ACTIVE },
  { id: 'u5', username: 'instrumentation', email: 'instrumentation@permitflow.com', phone: '+91 90000 00005', password: 'Passw0rd!', role: ROLES.INSTRUMENTATION_USER, status: ACCOUNT_STATUS.ACTIVE },
  { id: 'u6', username: 'maintenance', email: 'maintenance@permitflow.com', phone: '+91 90000 00006', password: 'Passw0rd!', role: ROLES.MAINTENANCE_USER, status: ACCOUNT_STATUS.ACTIVE },
  { id: 'u7', username: 'mechanical', email: 'mechanical@permitflow.com', phone: '+91 90000 00007', password: 'Passw0rd!', role: ROLES.MECHANICAL_USER, status: ACCOUNT_STATUS.ACTIVE },
  { id: 'u8', username: 'safety', email: 'safety@permitflow.com', phone: '+91 90000 00008', password: 'Passw0rd!', role: ROLES.SAFETY_OFFICER, status: ACCOUNT_STATUS.ACTIVE },
  { id: 'u9', username: 'security', email: 'security@permitflow.com', phone: '+91 90000 00009', password: 'Passw0rd!', role: ROLES.SECURITY, status: ACCOUNT_STATUS.ACTIVE },
  // A couple of pre-seeded pending requests so the Pending Requests page has data to show immediately.
  {
    id: 'u10',
    username: 'j.pereira',
    email: 'j.pereira@example.com',
    phone: '+91 98765 43210',
    password: 'Passw0rd!',
    role: ROLES.CONTRACTOR,
    status: ACCOUNT_STATUS.PENDING,
    registrationDate: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
  },
  {
    id: 'u11',
    username: 'k.iyer',
    email: 'k.iyer@example.com',
    phone: '+91 91234 56780',
    password: 'Passw0rd!',
    role: ROLES.ELECTRICAL_USER,
    status: ACCOUNT_STATUS.PENDING,
    registrationDate: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
].map((u) => ({
  registrationDate: new Date().toISOString(),
  approvalDate: null,
  approvedBy: null,
  rejectionReason: null,
  lastLogin: null,
  createdBy: 'system-seed',
  updatedBy: null,
  isActive: u.status === ACCOUNT_STATUS.ACTIVE,
  ...u,
}));

export function findByUsername(username) {
  return mockUsers.find((u) => u.username.toLowerCase() === username.toLowerCase());
}

export function findByEmail(email) {
  return mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function listUsers() {
  return mockUsers.filter((u) => u.status !== ACCOUNT_STATUS.PENDING && u.status !== ACCOUNT_STATUS.REJECTED);
}

export function listPending() {
  return mockUsers.filter((u) => u.status === ACCOUNT_STATUS.PENDING);
}

export function insertUser(record) {
  const user = {
    id: genId(),
    registrationDate: new Date().toISOString(),
    approvalDate: null,
    approvedBy: null,
    rejectionReason: null,
    lastLogin: null,
    createdBy: null,
    updatedBy: null,
    isActive: record.status === ACCOUNT_STATUS.ACTIVE,
    ...record,
  };
  mockUsers.push(user);
  return user;
}

export function updateUserById(id, patch) {
  const idx = mockUsers.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  mockUsers[idx] = { ...mockUsers[idx], ...patch };
  return mockUsers[idx];
}

export function deleteUserById(id) {
  const idx = mockUsers.findIndex((u) => u.id === id);
  if (idx === -1) return false;
  mockUsers.splice(idx, 1);
  return true;
}
