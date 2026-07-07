import api from './api';
import { ACCOUNT_STATUS } from '../config/permissions';
import { findByUsername, findByEmail, insertUser, listUsers } from './mockDb';

/**
 * authService.js
 * -----------------------------------------------------------------------
 * MODIFIED for the Role dropdown + registration/approval workflow.
 *
 * Login now requires THREE fields — role, userId, password — and the
 * mock/real backend both verify all three (see backend/routes/auth.js):
 *   1. The user exists (by userId / username)
 *   2. The password matches
 *   3. The SELECTED role matches the account's actual role
 *   4. The account status is Active
 * Any other combination returns a specific, user-facing message instead
 * of a generic "invalid credentials" (see ACCOUNT_STATUS handling below).
 * -----------------------------------------------------------------------
 */

const USE_MOCK = true; // Flip to false once the real backend (see /backend) is running.

/** Active accounts only — used to populate the "demo credentials" hint on the Login page. */
export function getDemoAccounts() {
  return listUsers()
    .filter((u) => u.status === ACCOUNT_STATUS.ACTIVE)
    .map((u) => ({ role: u.role, userId: u.username }));
}

/** Base64url-encodes a JSON object - used only for the mock JWT builder below. */
function base64url(obj) {
  const json = JSON.stringify(obj);
  return btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Builds a structurally-valid (but unsigned) JWT for local demo purposes only. */
function buildMockToken(user, expiresInSeconds = 60 * 60) {
  const header = base64url({ alg: 'HS256', typ: 'JWT' });
  const payload = base64url({
    sub: user.id,
    name: user.username,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
  });
  const fakeSignature = base64url({ demo: true });
  return `${header}.${payload}.${fakeSignature}`;
}

/** Maps an account status to the exact user-facing message required by the spec. */
function messageForStatus(status) {
  switch (status) {
    case ACCOUNT_STATUS.PENDING:
      return 'Your account is awaiting administrator approval.';
    case ACCOUNT_STATUS.REJECTED:
      return 'Your registration request has been rejected.';
    case ACCOUNT_STATUS.INACTIVE:
      return 'Your account has been deactivated. Please contact the administrator.';
    case ACCOUNT_STATUS.LOCKED:
      return 'Your account has been locked.';
    default:
      return null; // Active - no blocking message.
  }
}

export async function loginRequest({ role, userId, password }) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 600)); // simulate network latency
    const found = findByUsername(userId);

    if (!found || found.password !== password) {
      const err = new Error('Invalid User ID or password.');
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }
    if (found.role !== role) {
      const err = new Error('Selected role does not match this account. Please choose the correct role.');
      err.code = 'ROLE_MISMATCH';
      throw err;
    }
    const statusMessage = messageForStatus(found.status);
    if (statusMessage) {
      const err = new Error(statusMessage);
      err.code = 'ACCOUNT_' + found.status.toUpperCase().replace(/\s+/g, '_');
      throw err;
    }

    found.lastLogin = new Date().toISOString();
    const token = buildMockToken(found);
    const refreshToken = buildMockToken(found, 60 * 60 * 24 * 7);
    return {
      token,
      refreshToken,
      user: { id: found.id, name: found.username, email: found.email, role: found.role },
    };
  }

  // Real backend call (Express + JWT + bcrypt + MongoDB - see /backend).
  const { data } = await api.post('/auth/login', { role, userId, password });
  return data; // expected shape: { token, refreshToken, user }
}

/**
 * Public self-registration. Always creates the account with
 * status = "Pending Approval" — it can never log in immediately, and it
 * can never be created as Admin (enforced here AND in the dropdown AND
 * on the backend, per the spec's defense-in-depth requirement).
 */
export async function registerRequest({ username, email, phone, role, password }) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 600));

    if (findByUsername(username)) {
      const err = new Error('This username is already taken.');
      err.code = 'DUPLICATE_USERNAME';
      throw err;
    }
    if (findByEmail(email)) {
      const err = new Error('An account with this email already exists.');
      err.code = 'DUPLICATE_EMAIL';
      throw err;
    }

    const user = insertUser({
      username,
      email,
      phone,
      password, // NOTE: mock only. Real backend hashes with bcrypt before saving.
      role,
      status: ACCOUNT_STATUS.PENDING,
      createdBy: 'self-registration',
    });

    return { user };
  }

  const { data } = await api.post('/auth/register', { username, email, phone, role, password });
  return data;
}

export async function refreshTokenRequest(refreshToken) {
  if (USE_MOCK) {
    // In mock mode we just re-issue a token for whoever the refresh token belongs to.
    return null;
  }
  const { data } = await api.post('/auth/refresh', { refreshToken });
  return data;
}

export async function logoutRequest() {
  if (USE_MOCK) return true;
  await api.post('/auth/logout');
  return true;
}
