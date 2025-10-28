import mongoose, { Schema, Document, Model } from 'mongoose';

export type PayoutStatus = 'pending' | 'paid';

export interface IPayout extends Document {
  driverId: string;
  weekIdentifier: string; // e.g. 2025-W43
  amount: number;
  tripIds: string[];
  status: PayoutStatus;
}

const PayoutSchema = new Schema<IPayout>({
  driverId: { type: String, required: true, index: true },
  weekIdentifier: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  tripIds: { type: [String], default: [] },
  status: { type: String, enum: ['pending','paid'], default: 'pending' },
}, { timestamps: true });

export const Payout: Model<IPayout> = mongoose.models.Payout || mongoose.model<IPayout>('Payout', PayoutSchema);
