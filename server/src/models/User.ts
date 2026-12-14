import { Schema, model, Document, Types } from 'mongoose';

export type UserRole = 'admin' | 'security' | 'tenant' | 'visitor';
export type UserStatus = 'active' | 'blocked';

export interface IUser extends Document {
  fullName: string;
  role: UserRole;
  companyId?: Types.ObjectId;
  passwordHash: string;
  status: UserStatus;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'security', 'tenant', 'visitor'],
      required: true,
    },
    companyId: { type: Schema.Types.ObjectId, ref: 'Company' },
    passwordHash: { type: String, required: true, select: false },
    status: {
      type: String,
      enum: ['active', 'blocked'],
      default: 'active',
    },
  },
  { timestamps: true }
);

export const User = model<IUser>('User', UserSchema);