/**
 * utils/auth.js
 * Helpers for storing/reading/validating the JWT and decoding its payload
 * without needing an extra dependency (simple base64url decode).
 */

const TOKEN_KEY = 'rbac_token';
const REFRESH_KEY = 'rbac_refresh_token';

export function saveToken(token, remember = true) {
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, token);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export function saveRefreshToken(token) {
  localStorage.setItem(REFRESH_KEY, token);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

/** Decodes a JWT payload (does NOT verify signature - that's the server's job). */
export function decodeToken(token) {
  try {
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
    );
    return JSON.parse(json);
  } catch (err) {
    return null;
  }
}

/** Returns true if the token is expired (or unreadable). */
export function isTokenExpired(token) {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;
  const nowInSeconds = Date.now() / 1000;
  return decoded.exp < nowInSeconds;
}

/** Returns ms remaining until expiry (negative if already expired). */
export function msUntilExpiry(token) {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return -1;
  return decoded.exp * 1000 - Date.now();
}
