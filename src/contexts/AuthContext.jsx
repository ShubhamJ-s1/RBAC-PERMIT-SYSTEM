import React, { createContext, useEffect, useState, useCallback, useRef } from 'react';
import { loginRequest, logoutRequest } from '../services/authService';
import {
  saveToken,
  getToken,
  clearToken,
  saveRefreshToken,
  isTokenExpired,
  msUntilExpiry,
  decodeToken,
} from '../utils/auth';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { id, name, email, role }
  const [loading, setLoading] = useState(true); // initial session bootstrap
  const [authError, setAuthError] = useState(null);
  const logoutTimerRef = useRef(null);

  const scheduleAutoLogout = useCallback((token) => {
    if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    const remaining = msUntilExpiry(token);
    if (remaining <= 0) return;
    logoutTimerRef.current = setTimeout(() => {
      logout('Your session has expired. Please log in again.');
    }, remaining);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Bootstrap session from a previously stored token (page refresh, etc).
  useEffect(() => {
    const token = getToken();
    if (token && !isTokenExpired(token)) {
      const decoded = decodeToken(token);
      setUser({ id: decoded.sub, name: decoded.name, role: decoded.role });
      scheduleAutoLogout(token);
    } else if (token) {
      clearToken();
    }
    setLoading(false);
  }, [scheduleAutoLogout]);

  const login = useCallback(
    async ({ role, userId, password, remember }) => {
      setAuthError(null);
      try {
        const { token, refreshToken, user: loggedInUser } = await loginRequest({ role, userId, password });
        saveToken(token, remember);
        if (refreshToken) saveRefreshToken(refreshToken);
        setUser(loggedInUser);
        scheduleAutoLogout(token);
        return loggedInUser;
      } catch (err) {
        setAuthError(err.message || 'Login failed. Please try again.');
        throw err;
      }
    },
    [scheduleAutoLogout]
  );

  const logout = useCallback((message) => {
    logoutRequest().catch(() => {});
    clearToken();
    setUser(null);
    if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    if (message) setAuthError(message);
  }, []);

  const value = {
    user,
    role: user?.role || null,
    isAuthenticated: !!user,
    loading,
    authError,
    setAuthError,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
