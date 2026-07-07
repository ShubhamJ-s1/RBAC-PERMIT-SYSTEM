import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { ROLES, ACCOUNT_STATUS } from '../data/roles.js';

/**
 * backend/data/seedAdmin.js  (section 3 of the spec)
 * -----------------------------------------------------------------------
 * Enterprise security rule: the FIRST Admin account must never be created
 * through the public /register form (which explicitly excludes the Admin
 * role from its dropdown — see REGISTRABLE_ROLES). Instead, this script
 * bootstraps exactly one Admin account, only if no Admin already exists.
 *
 * Run manually:      node data/seedAdmin.js
 * Or automatically:  imported and awaited from server.js on every boot
 *                     (see ensureFirstAdmin() below and its call site in
 *                     server.js) so a fresh deployment is never left
 *                     without an Admin, without ever creating a duplicate.
 * -----------------------------------------------------------------------
 */
export async function ensureFirstAdmin() {
  const existingAdmin = await User.findOne({ role: ROLES.ADMIN });
  if (existingAdmin) {
    console.log(`Admin already exists (${existingAdmin.username}) - skipping bootstrap.`);
    return existingAdmin;
  }

  const admin = await User.create({
    username: 'admin',
    email: process.env.ADMIN_NOTIFICATION_EMAIL || 'admin@permitflow.com',
    phone: '+91 90000 00000',
    password: 'Admin@123', // hashed automatically by the pre('save') hook in models/User.js
    role: ROLES.ADMIN,
    status: ACCOUNT_STATUS.ACTIVE,
    approvalDate: new Date(),
    approvedBy: 'system-bootstrap',
    createdBy: 'system-bootstrap',
  });

  console.log('Bootstrap Admin account created:');
  console.log('  Username: admin');
  console.log('  Password: Admin@123 (change this immediately after first login)');
  return admin;
}

// Allow running directly: `node data/seedAdmin.js`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seedAdmin.js');
if (isDirectRun) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(async () => {
      await ensureFirstAdmin();
      await mongoose.disconnect();
      console.log('Done.');
    })
    .catch((err) => {
      console.error('Failed to bootstrap Admin:', err.message);
      process.exit(1);
    });
}
