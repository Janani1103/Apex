import mongoose, { Schema, Document, Model } from 'mongoose';

export type UserRole = 'SUPER_ADMIN' | 'STAFF' | 'CLIENT';

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  clientCode?: string;
  linkedRecordType?: 'Worker' | 'VisaInquiry';
  linkedRecordId?: string;
  mustChangePassword?: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true, default: '' },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['SUPER_ADMIN', 'STAFF', 'CLIENT'], default: 'STAFF', index: true },
    isActive: { type: Boolean, default: true },
    clientCode: { type: String, sparse: true, index: true },
    linkedRecordType: { type: String, enum: ['Worker', 'VisaInquiry'] },
    linkedRecordId: { type: String },
    mustChangePassword: { type: Boolean, default: false },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export default User;
