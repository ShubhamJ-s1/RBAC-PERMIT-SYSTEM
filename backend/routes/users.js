import { Router } from 'express';
import User from '../models/User.js';
import { requireAuth, requirePermission } from '../middleware/auth.js';
import { PAGES, ACCOUNT_STATUS } from '../data/roles.js';
import { sendApprovalEmail, sendRejectionEmail } from '../services/emailService.js';

const router = Router();

// Every route below requires a valid session; individual routes then
// apply the specific page permission they belong to (User Management vs.
// Pending Requests vs. Create User are three separate permission keys).
router.use(requireAuth);

// ------------------------------------------------------------------
// Pending Registration Requests (section 5, 6, 7)
// ------------------------------------------------------------------

// GET /api/users/pending - list all accounts awaiting approval
router.get('/pending', requirePermission(PAGES.PENDING_REQUESTS), async (req, res) => {
  const requests = await User.find({ status: ACCOUNT_STATUS.PENDING }).sort({ registrationDate: -1 });
  res.json({ requests: requests.map((u) => u.toSafeJSON()) });
});

// POST /api/users/:id/approve
router.post('/:id/approve', requirePermission(PAGES.PENDING_REQUESTS), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Request not found.' });

  user.status = ACCOUNT_STATUS.ACTIVE;
  user.approvedBy = req.user.name;
  user.approvalDate = new Date();
  user.updatedBy = req.user.name;
  await user.save();

  await sendApprovalEmail(user.toSafeJSON());

  res.json({ user: user.toSafeJSON() });
});

// POST /api/users/:id/reject  { reason?: string }
router.post('/:id/reject', requirePermission(PAGES.PENDING_REQUESTS), async (req, res) => {
  const { reason } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Request not found.' });

  user.status = ACCOUNT_STATUS.REJECTED;
  user.rejectionReason = reason || null;
  user.updatedBy = req.user.name;
  await user.save();

  await sendRejectionEmail(user.toSafeJSON(), reason);

  res.json({ user: user.toSafeJSON() });
});

// ------------------------------------------------------------------
// User Management (section 9) - list/create/edit/delete/lifecycle actions
// ------------------------------------------------------------------

// GET /api/users - list all active/inactive/locked users (excludes pending/rejected)
router.get('/', requirePermission(PAGES.ADMIN_USERS), async (req, res) => {
  const users = await User.find({ status: { $nin: [ACCOUNT_STATUS.PENDING, ACCOUNT_STATUS.REJECTED] } });
  res.json({ users: users.map((u) => u.toSafeJSON()) });
});

// POST /api/users - Admin creates a user directly (section 8): Active immediately, no approval.
router.post('/', requirePermission(PAGES.CREATE_USER), async (req, res) => {
  const { username, email, phone, role, password } = req.body;
  if (!username || !email || !phone || !role || !password) {
    return res.status(400).json({ message: 'All fields are required.' });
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
    status: ACCOUNT_STATUS.ACTIVE,
    approvalDate: new Date(),
    approvedBy: req.user.name,
    createdBy: req.user.name,
  });

  res.status(201).json({ user: user.toSafeJSON() });
});

// PATCH /api/users/:id - update user fields / assign role / change status
router.patch('/:id', requirePermission(PAGES.ADMIN_USERS), async (req, res) => {
  const { username, email, phone, role, status } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });

  if (username) user.username = username;
  if (email) user.email = email;
  if (phone) user.phone = phone;
  if (role) user.role = role;
  if (status) user.status = status;
  user.updatedBy = req.user.name;

  await user.save();
  res.json({ user: user.toSafeJSON() });
});

// DELETE /api/users/:id
router.delete('/:id', requirePermission(PAGES.ADMIN_USERS), async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  res.json({ message: 'User deleted.' });
});

// POST /api/users/:id/reset-password  { newPassword }
router.post('/:id/reset-password', requirePermission(PAGES.ADMIN_USERS), async (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword) return res.status(400).json({ message: 'A new password is required.' });

  const user = await User.findById(req.params.id).select('+password');
  if (!user) return res.status(404).json({ message: 'User not found.' });

  user.password = newPassword; // re-hashed automatically by the pre('save') hook
  user.updatedBy = req.user.name;
  await user.save();

  res.json({ message: 'Password reset successfully.' });
});

// POST /api/users/:id/lock
router.post('/:id/lock', requirePermission(PAGES.ADMIN_USERS), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  user.status = ACCOUNT_STATUS.LOCKED;
  user.updatedBy = req.user.name;
  await user.save();
  res.json({ user: user.toSafeJSON() });
});

// POST /api/users/:id/unlock
router.post('/:id/unlock', requirePermission(PAGES.ADMIN_USERS), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  user.status = ACCOUNT_STATUS.ACTIVE;
  user.updatedBy = req.user.name;
  await user.save();
  res.json({ user: user.toSafeJSON() });
});

// POST /api/users/:id/activate
router.post('/:id/activate', requirePermission(PAGES.ADMIN_USERS), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  user.status = ACCOUNT_STATUS.ACTIVE;
  user.updatedBy = req.user.name;
  await user.save();
  res.json({ user: user.toSafeJSON() });
});

// POST /api/users/:id/deactivate
router.post('/:id/deactivate', requirePermission(PAGES.ADMIN_USERS), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  user.status = ACCOUNT_STATUS.INACTIVE;
  user.updatedBy = req.user.name;
  await user.save();
  res.json({ user: user.toSafeJSON() });
});

export default router;
