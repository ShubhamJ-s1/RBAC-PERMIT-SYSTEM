import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { ROLES, ACCOUNT_STATUS } from './roles.js';

// Run with: node data/seed.js
// Creates one ACTIVE dummy user per non-Admin role for local testing/demo.
// The Admin account itself is bootstrapped separately by seedAdmin.js -
// run that FIRST (or just start the server, which runs it automatically).
// Password for all dummy accounts below: Passw0rd!

// MODIFIED: field names updated to match the extended User schema
// (username/phone/status replace the old name-only shape).
const DUMMY_USERS = [
  { username: 'incharge', email: 'incharge@permitflow.com', phone: '+91 90000 00002', role: ROLES.AREA_INCHARGE },
  { username: 'contractor', email: 'contractor@permitflow.com', phone: '+91 90000 00003', role: ROLES.CONTRACTOR },
  { username: 'electrical', email: 'electrical@permitflow.com', phone: '+91 90000 00004', role: ROLES.ELECTRICAL_USER },
  { username: 'instrumentation', email: 'instrumentation@permitflow.com', phone: '+91 90000 00005', role: ROLES.INSTRUMENTATION_USER },
  { username: 'maintenance', email: 'maintenance@permitflow.com', phone: '+91 90000 00006', role: ROLES.MAINTENANCE_USER },
  { username: 'mechanical', email: 'mechanical@permitflow.com', phone: '+91 90000 00007', role: ROLES.MECHANICAL_USER },
  { username: 'safety', email: 'safety@permitflow.com', phone: '+91 90000 00008', role: ROLES.SAFETY_OFFICER },
  { username: 'security', email: 'security@permitflow.com', phone: '+91 90000 00009', role: ROLES.SECURITY },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({ email: { $in: DUMMY_USERS.map((u) => u.email) } });
  for (const u of DUMMY_USERS) {
    await User.create({
      ...u,
      password: 'Passw0rd!',
      status: ACCOUNT_STATUS.ACTIVE,
      approvalDate: new Date(),
      approvedBy: 'system-seed',
      createdBy: 'system-seed',
    });
    console.log(`Created ${u.role}: ${u.username} (${u.email})`);
  }
  await mongoose.disconnect();
  console.log('Seeding complete.');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
