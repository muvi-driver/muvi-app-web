import mongoose, { Schema, Document, Model } from 'mongoose';

export type UserRole = 'PASSENGER' | 'DRIVER' | 'ADMIN';

export interface IUser extends Document {
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  phone?: string;
  username?: string;
  isApproved?: boolean; // admin approval status for drivers
  isAvailable?: boolean; // availability flag for drivers
  zone?: string; // driver service zone label
  fcmTokens?: string[];
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  role: { type: String, required: true, enum: ['PASSENGER', 'DRIVER', 'ADMIN'] },
  passwordHash: { type: String, required: true },
  phone: { type: String },
  username: { type: String },
  isApproved: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: false },
  zone: { type: String },
  fcmTokens: { type: [String], default: [] },
}, { timestamps: true });

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
