import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext.jsx';

/** Convenience hook: const { user, role, login, logout, isAuthenticated } = useAuth(); */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an <AuthProvider>');
  return ctx;
}
