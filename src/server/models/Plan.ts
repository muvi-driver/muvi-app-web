import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILocation {
  address: string;
  lat: number;
  lng: number;
}

export interface IPlanTripDefinition {
  dayOfWeek: number;
  time: string;
  origin: ILocation;
  destination: ILocation;
}

export type PlanStatus = 'PROPOSAL' | 'CONFIRMED' | 'COMPLETED';

export interface IPlan extends Document {
  passengerId: string;
  passengerName: string;
  driverId?: string;
  name: string;
  status: PlanStatus;
  schedule: IPlanTripDefinition[];
  isActive: boolean;
  pausedWeeks: string[];
}

const LocationSchema = new Schema<ILocation>({
  address: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
}, { _id: false });

const PlanTripSchema = new Schema<IPlanTripDefinition>({
  dayOfWeek: { type: Number, required: true },
  time: { type: String, required: true },
  origin: { type: LocationSchema, required: true },
  destination: { type: LocationSchema, required: true },
}, { _id: false });

const PlanSchema = new Schema<IPlan>({
  passengerId: { type: String, required: true, index: true },
  passengerName: { type: String, required: true },
  driverId: { type: String },
  name: { type: String, required: true },
  status: { type: String, enum: ['PROPOSAL', 'CONFIRMED', 'COMPLETED'], default: 'PROPOSAL' },
  schedule: { type: [PlanTripSchema], default: [] },
  isActive: { type: Boolean, default: true },
  pausedWeeks: { type: [String], default: [] },
}, { timestamps: true });

export const Plan: Model<IPlan> = mongoose.models.Plan || mongoose.model<IPlan>('Plan', PlanSchema);
