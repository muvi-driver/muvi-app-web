import mongoose, { Schema, Document, Model } from 'mongoose';

export type PaymentStatus = 'pending' | 'approved' | 'rejected';
export type PaymentType = 'reservation' | 'balance';

export interface IPayment extends Document {
  planId: string;
  passengerId: string;
  amount: number;
  type: PaymentType;
  status: PaymentStatus;
  mpPreferenceId?: string;
  mpPaymentId?: string;
  statusDetail?: string;
  payerEmail?: string;
  description?: string;
}

const PaymentSchema = new Schema<IPayment>({
  planId: { type: String, required: true, index: true },
  passengerId: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['reservation','balance'], required: true },
  status: { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  mpPreferenceId: { type: String },
  mpPaymentId: { type: String },
  statusDetail: { type: String },
  payerEmail: { type: String },
  description: { type: String },
}, { timestamps: true });

export const Payment: Model<IPayment> = mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);
