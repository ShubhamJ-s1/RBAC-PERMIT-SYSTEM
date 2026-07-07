import api from './api';
import { ACCOUNT_STATUS } from '../config/permissions';
import { listUsers, listPending, insertUser, updateUserById, deleteUserById, findByUsername, findByEmail } from './mockDb';
import { sendApprovalEmail, sendRejectionEmail, notifyAdminOfNewRegistration } from './emailService';

const USE_MOCK = false; // Mirrors the flag in authService.js - flip both together.

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

/** All non-pending, non-rejected accounts - the "User Management" table. */
export async function fetchAllUsers() {
  if (USE_MOCK) {
    await delay();
    return listUsers();
  }
  const { data } = await api.get('/users');
  return data.users;
}

/** Accounts awaiting administrator approval. */
export async function fetchPendingRequests() {
  if (USE_MOCK) {
    await delay();
    return listPending();
  }
  const { data } = await api.get('/users/pending');
  return data.requests;
}

/**
 * Admin-initiated user creation. Unlike public registration, this
 * activates the account immediately (no approval step).
 */
export async function createUserByAdmin(payload, adminName) {
  if (USE_MOCK) {
    await delay();
    if (findByUsername(payload.username)) throw new Error('This username is already taken.');
    if (findByEmail(payload.email)) throw new Error('An account with this email already exists.');
    const user = insertUser({ ...payload, status: ACCOUNT_STATUS.ACTIVE, createdBy: adminName });
    return user;
  }
  const { data } = await api.post('/users', payload);
  return data.user;
}

export async function approveUser(id, adminName) {
  if (USE_MOCK) {
    await delay();
    const user = updateUserById(id, {
      status: ACCOUNT_STATUS.ACTIVE,
      approvedBy: adminName,
      approvalDate: new Date().toISOString(),
      updatedBy: adminName,
    });
    if (user) await sendApprovalEmail(user);
    return user;
  }
  const { data } = await api.post(`/users/${id}/approve`);
  return data.user;
}

export async function rejectUser(id, reason, adminName) {
  if (USE_MOCK) {
    await delay();
    const user = updateUserById(id, {
      status: ACCOUNT_STATUS.REJECTED,
      rejectionReason: reason || null,
      updatedBy: adminName,
    });
    if (user) await sendRejectionEmail(user, reason);
    return user;
  }
  const { data } = await api.post(`/users/${id}/reject`, { reason });
  return data.user;
}

export async function updateUser(id, patch, adminName) {
  if (USE_MOCK) {
    await delay();
    return updateUserById(id, { ...patch, updatedBy: adminName });
  }
  const { data } = await api.patch(`/users/${id}`, patch);
  return data.user;
}

export async function deleteUser(id) {
  if (USE_MOCK) {
    await delay();
    return deleteUserById(id);
  }
  await api.delete(`/users/${id}`);
  return true;
}

export async function resetPassword(id, newPassword, adminName) {
  if (USE_MOCK) {
    await delay();
    return updateUserById(id, { password: newPassword, updatedBy: adminName });
  }
  const { data } = await api.post(`/users/${id}/reset-password`, { newPassword });
  return data;
}

export async function setLocked(id, locked, adminName) {
  return updateUser(id, { status: locked ? ACCOUNT_STATUS.LOCKED : ACCOUNT_STATUS.ACTIVE }, adminName);
}

export async function setActive(id, active, adminName) {
  return updateUser(id, { status: active ? ACCOUNT_STATUS.ACTIVE : ACCOUNT_STATUS.INACTIVE }, adminName);
}

// Re-exported so pages that trigger a registration (Register.jsx) can also
// notify the admin mailbox without importing emailService directly.
export { notifyAdminOfNewRegistration };
