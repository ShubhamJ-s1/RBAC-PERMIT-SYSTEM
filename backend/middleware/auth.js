import jwt from 'jsonwebtoken';
import { canRoleAccess } from '../data/roles.js';

/** Verifies the Bearer JWT on the request and attaches req.user. */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Missing authentication token.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { sub, name, role, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

/** Restricts a route to specific roles (Admin is always implicitly allowed). */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated.' });
    if (req.user.role === 'Admin' || allowedRoles.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json({ message: "You don't have permission to access this resource." });
  };
}

/** Restricts a route to roles that have a given page-level permission. */
export function requirePermission(pageKey) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated.' });
    if (!canRoleAccess(req.user.role, pageKey)) {
      return res.status(403).json({ message: "You don't have permission to access this resource." });
    }
    next();
  };
}
