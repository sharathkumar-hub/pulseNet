import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export type UserRole = 'PATIENT' | 'DONOR' | 'PHARMACY' | 'HOSPITAL' | 'BLOOD_BANK' | 'ADMIN';
export type AuthProviderType = 'LOCAL' | 'GOOGLE' | 'GITHUB' | 'LINKEDIN';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  avatar?: string;
  authProvider: AuthProviderType;
  providerId?: string;
  role: UserRole;
  phone: string;
  locality?: string;
  bloodGroup?: string;
  organizationName?: string;
  licenseNo?: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, select: false },
    avatar: { type: String, default: '' },
    authProvider: { type: String, enum: ['LOCAL', 'GOOGLE', 'GITHUB', 'LINKEDIN'], default: 'LOCAL' },
    providerId: { type: String, default: '' },
    role: {
      type: String,
      enum: ['PATIENT', 'DONOR', 'PHARMACY', 'HOSPITAL', 'BLOOD_BANK', 'ADMIN'],
      default: 'PATIENT',
    },
    phone: { type: String, default: '' },
    locality: { type: String, default: 'Central Metro Area' },
    bloodGroup: { type: String, default: 'O+' },
    organizationName: { type: String },
    licenseNo: { type: String },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Hash password before saving if modified
UserSchema.pre<IUser>('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err: any) {
    next(err);
  }
});

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model<IUser>('User', UserSchema);
