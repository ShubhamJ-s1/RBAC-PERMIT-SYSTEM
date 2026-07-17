import { usePermission } from '../hooks/usePermission';

/**
 * Inline guard for hiding/showing pieces of UI (buttons, cards, menu items)
 * based on permission, without needing a full route change.
 *
 * Usage:
 *   <PermissionGuard pageKey="admin-users">
 *     <button>Delete user</button>
 *   </PermissionGuard>
 */
export default function PermissionGuard({ pageKey, fallback = null, children }) {
  const { canAccess } = usePermission();
  return canAccess(pageKey) ? children : fallback;
}
