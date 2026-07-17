import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { ACCOUNT_STATUS, REGISTRABLE_ROLES } from '../data/roles.js';
import { notifyAdminOfNewRegistration } from '../services/emailService.js';

const router = Router();

function signAccessToken(user) {
  return jwt.sign({ sub: user._id.toString(), name: user.username, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
}

function signRefreshToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
  });
}

/** Maps a non-Active status to the exact user-facing message required by the spec (section 11). */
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

// MODIFIED: POST /api/auth/login
// Now requires { role, userId, password } and checks, in order:
//   1. user exists (by username === userId)
//   2. password matches
//   3. selected role matches the account's actual role
//   4. account status is Active
router.post('/login', async (req, res) => {
  const { role, userId, password } = req.body;
  if (!role || !userId || !password) {
    return res.status(400).json({ message: 'Role, User ID, and password are all required.' });
  }

  const user = await User.findOne({ username: userId }).select('+password');
  if (!user) {
    return res.status(401).json({ message: 'Invalid User ID or password.' });
  }

  const validPassword = await user.comparePassword(password);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid User ID or password.' });
  }

  if (user.role !== role) {
    return res.status(401).json({ message: 'Selected role does not match this account. Please choose the correct role.' });
  }

  const statusMessage = messageForStatus(user.status);
  if (statusMessage) {
    return res.status(403).json({ message: statusMessage });
  }

  user.lastLogin = new Date();
  await user.save();

  const token = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  res.json({ token, refreshToken, user: user.toSafeJSON() });
});

// NEW: POST /api/auth/register (public self-registration, section 2)
// Always creates status = "Pending Approval". Admin can never be selected
// here — REGISTRABLE_ROLES excludes it, and we double-check server-side
// too (defense in depth, since the frontend dropdown can be tampered with).
router.post('/register', async (req, res) => {
  const { username, email, phone, role, password, confirmPassword } = req.body;

  if (!username || !email || !phone || !role || !password) {
    return res.status(400).json({ message: 'All fields are required.' });
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match.' });
  }
  if (!REGISTRABLE_ROLES.includes(role)) {
    return res.status(400).json({ message: 'Invalid role selected.' });
  }

  const [existingUsername, existingEmail] = await Promise.all([
    User.findOne({ username }),
    User.findOne({ email: email.toLowerCase() }),
  ]);
  if (existingUsername) return res.status(409).json({ message: 'This username is already taken.' });
  if (existingEmail) return res.status(409).json({ message: 'An account with this email already exists.' });

  const user = await User.create({
    username,
    email,
    phone,
    password,
    role,
    status: ACCOUNT_STATUS.PENDING,
    createdBy: 'self-registration',
  });

  await notifyAdminOfNewRegistration(user.toSafeJSON());

  res.status(201).json({
    message: 'Your registration request has been submitted successfully and is awaiting administrator approval.',
    user: user.toSafeJSON(),
  });
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ message: 'Refresh token is required.' });

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.sub);
    if (!user || user.status !== ACCOUNT_STATUS.ACTIVE) {
      return res.status(401).json({ message: 'Invalid refresh token.' });
    }

    const token = signAccessToken(user);
    res.json({ token, user: user.toSafeJSON() });
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired refresh token.' });
  }
});

// POST /api/auth/logout
// Stateless JWT: real invalidation would use a token blocklist/short TTL.
router.post('/logout', requireAuth, (req, res) => {
  res.json({ message: 'Logged out.' });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.sub);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  res.json({ user: user.toSafeJSON() });
});

export default router;
