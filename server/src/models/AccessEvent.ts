import { Schema, model, Document, Types } from 'mongoose';

export type AccessDirection = 'in' | 'out';
export type AccessResult = 'granted' | 'denied';

export interface IAccessEvent extends Document {
  passId: Types.ObjectId;
  timestamp: Date;
  deviceId: string;
  direction: AccessDirection;
  result: AccessResult;
}

const AccessEventSchema = new Schema<IAccessEvent>({
  passId: { type: Schema.Types.ObjectId, ref: 'Pass', required: true },
  timestamp: { type: Date, default: Date.now },
  deviceId: { type: String, required: true },
  direction: { type: String, enum: ['in', 'out'], required: true },
  result: { type: String, enum: ['granted', 'denied'], required: true },
});

AccessEventSchema.index({ passId: 1, timestamp: -1 });

export const AccessEvent = model<IAccessEvent>('AccessEvent', AccessEventSchema);