import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { canRoleAccess } from '../config/permissions';

/**
 * Wraps a route (or group of nested routes) that requires the current
 * user's role to have a specific page permission.
 *
 * Usage:
 *   <Route element={<RoleBasedRoute pageKey="reports" />}>
 *     <Route path="/reports" element={<Reports />} />
 *   </Route>
 */
export default function RoleBasedRoute({ pageKey }) {
  const { role } = useAuth();

  if (!canRoleAccess(role, pageKey)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
