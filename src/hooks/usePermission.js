import { useCallback } from 'react';
import { useAuth } from './useAuth';
import { canRoleAccess, getAccessiblePages } from '../config/permissions';

/**
 * usePermission()
 * Example:
 *   const { canAccess } = usePermission();
 *   if (canAccess('reports')) { ... }
 */
export function usePermission() {
  const { role } = useAuth();

  const canAccess = useCallback((pageKey) => canRoleAccess(role, pageKey), [role]);
  const accessiblePages = getAccessiblePages(role);

  return { canAccess, accessiblePages, role };
}
