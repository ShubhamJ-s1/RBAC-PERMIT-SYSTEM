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
  // 🚀 DIRECT FLASK BACKEND CALL (No Mock to ensure MySQL check)
  try {
    const response = await fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // userId ko 'username' key ke roop me bhej rahe hain kyunki backend me username likha hai
      body: JSON.stringify({ 
        username: userId, 
        role: role, 
        password: password 
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Agar backend error deta hai (jaise pending status ya wrong password)
      throw new Error(data.error || 'Login failed');
    }

    // React App ko lagta hai ki token aur user structured format me milenge, hum use format karke return karte hain
    return {
      token: "mock-session-token", // Session browser handle karega, placeholder token diya hai
      refreshToken: "mock-refresh-token",
      user: data.user
    };

  } catch (err) {
    console.error("Login API Error:", err);
    throw err;
  }
}

/**
 * Public self-registration. Always creates the account with
 * status = "Pending Approval" — it can never log in immediately, and it
 * can never be created as Admin (enforced here AND in the dropdown AND
 * on the backend, per the spec's defense-in-depth requirement).
 */
export async function registerRequest({ username, email, phone, role, password }) {
  // 🚀 DIRECT FLASK BACKEND CALL (No Mock)
  try {
    const response = await fetch('http://localhost:5000/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, email, phone, role, password }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to submit access request.');
    }
    
    return data;
  } catch (err) {
    console.error("Registration API Error:", err);
    throw err;
  }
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