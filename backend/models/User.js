import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLE_VALUES, ACCOUNT_STATUS_VALUES } from '../data/roles.js';

/**
 * MODIFIED: Extended per the registration/approval workflow spec (section 12).
 * Added: username (the login "User ID"), phone, status + its lifecycle
 * timestamps/actors, lastLogin, createdBy/updatedBy, isActive flag.
 * `email` and `password` (bcrypt-hashed) are unchanged from the original model.
 */
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 3 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, required: true, enum: ROLE_VALUES },

    status: {
      type: String,
      required: true,
      enum: ACCOUNT_STATUS_VALUES,
      default: 'Pending Approval',
    },

    registrationDate: { type: Date, default: Date.now },
    approvalDate: { type: Date, default: null },
    approvedBy: { type: String, default: null }, // admin username/name who approved
    rejectionReason: { type: String, default: null },

    lastLogin: { type: Date, default: null },
    createdBy: { type: String, default: null }, // 'self-registration' | admin name | 'system-seed'
    updatedBy: { type: String, default: null },

    // Kept for backwards compatibility with the original model / any
    // existing code that reads isActive directly; status is now the
    // source of truth and isActive is derived from it on save.
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Keep isActive in sync with status so old code paths (and DB queries)
// that check isActive still work correctly after this migration.
userSchema.pre('save', function syncActiveFlag(next) {
  this.isActive = this.status === 'Active';
  next();
});

// Hash the password whenever it is created/changed.
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    username: this.username,
    email: this.email,
    phone: this.phone,
    role: this.role,
    status: this.status,
    registrationDate: this.registrationDate,
    approvalDate: this.approvalDate,
    approvedBy: this.approvedBy,
    rejectionReason: this.rejectionReason,
    lastLogin: this.lastLogin,
    createdBy: this.createdBy,
    updatedBy: this.updatedBy,
  };
};

export default mongoose.model('User', userSchema);
