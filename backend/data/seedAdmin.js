import 'dotenv/config';
import User from '../models/User.js';
import { ROLES, ACCOUNT_STATUS } from '../data/roles.js';
import { sequelize, connectDB } from '../config/db.js'; // SQL configuration import kiya

/**
 * backend/data/seedAdmin.js
 * -----------------------------------------------------------------------
 * Enterprise security rule: System me hamesha kam se kam ek Admin hona zaroori hai.
 * Agar database me koi Admin nahi hai, toh ye script ek default Admin account bana degi.
 * -----------------------------------------------------------------------
 */
export async function ensureFirstAdmin() {
  // MongoDB ke User.findOne ko Sequelize ke User.findOne me badla
  const existingAdmin = await User.findOne({ where: { role: ROLES.ADMIN } });
  
  if (existingAdmin) {
    console.log(`ℹ️ Admin already exists (${existingAdmin.username}) - skipping bootstrap.`);
    return existingAdmin;
  }

  // MongoDB ke User.create ki jagah Sequelize User.create format
  const admin = await User.create({
    username: 'admin',
    email: process.env.ADMIN_NOTIFICATION_EMAIL || 'admin@permitflow.com',
    phone: '+91 90000 00000',
    password: 'Admin@123', // models/User.js ka beforeCreate hook ise automatically hash kar dega
    role: ROLES.ADMIN,
    status: ACCOUNT_STATUS.ACTIVE,
    createdBy: 'system-bootstrap'
    // Note: Agar aapke SQL Schema me approvalDate ya approvedBy columns nahi hain, 
    // toh wo ignore ho jayenge ya unhe models/User.js me add karna hoga.
  });

  console.log('✅ Bootstrap Admin account created successfully:');
  console.log('   Username: admin');
  console.log('   Password: Admin@123 (change this immediately after first login)');
  return admin;
}

// Allow running directly: `node data/seedAdmin.js`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seedAdmin.js');
if (isDirectRun) {
  const runStandalone = async () => {
    try {
      await connectDB(); // Database connection start kiya
      await sequelize.sync(); // Check karein ki table bani hai ya nahi
      await ensureFirstAdmin();
      await sequelize.close(); // Connection close kiya
      console.log('Done.');
    } catch (err) {
      console.error('❌ Failed to bootstrap Admin:', err.message);
      process.exit(1);
    }
  };
  
  runStandalone();
}