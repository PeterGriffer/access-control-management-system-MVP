import { Schema, model, Document, Types } from 'mongoose';

export type PassType = 'permanent' | 'temporary' | 'guest';
export type PassStatus = 'active' | 'revoked' | 'expired';

export interface IPass extends Document {
  type: PassType;
  validFrom: Date;
  validTo: Date;
  userId: Types.ObjectId;
  status: PassStatus;
  qrToken: string;
}

const PassSchema = new Schema<IPass>(
  {
    type: {
      type: String,
      enum: ['permanent', 'temporary', 'guest'],
      required: true,
    },
    validFrom: { type: Date, required: true },
    validTo: { type: Date, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['active', 'revoked', 'expired'],
      default: 'active',
    },
    qrToken: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

PassSchema.index({ userId: 1, status: 1 });

export const Pass = model<IPass>('Pass', PassSchema);