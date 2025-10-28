import mongoose, { Schema, Document, Model } from 'mongoose';

export type TripStatus = 'PENDING_CONFIRMATION' | 'SCHEDULED' | 'DRIVER_ASSIGNED' | 'DRIVER_EN_ROUTE' | 'DRIVER_AT_PICKUP' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface ITrip extends Document {
  passengerId: string;
  driverId?: string;
  origin: { address: string; lat: number; lng: number };
  destination: { address: string; lat: number; lng: number };
  scheduledTime: string;
  actualStartTime?: string;
  actualEndTime?: string;
  status: TripStatus;
  distanceKm?: number;
  planId?: string;
  driverNotified60?: boolean;
  passengerNotified30?: boolean;
  cancelReason?: string;
}

const TripSchema = new Schema<ITrip>({
  passengerId: { type: String, required: true, index: true },
  driverId: { type: String },
  origin: { address: String, lat: Number, lng: Number },
  destination: { address: String, lat: Number, lng: Number },
  scheduledTime: { type: String },
  actualStartTime: { type: String },
  actualEndTime: { type: String },
  status: { type: String, default: 'SCHEDULED' },
  distanceKm: { type: Number },
  planId: { type: String, index: true },
  driverNotified60: { type: Boolean, default: false },
  passengerNotified30: { type: Boolean, default: false },
  cancelReason: { type: String },
}, { timestamps: true });

export const Trip: Model<ITrip> = mongoose.models.Trip || mongoose.model<ITrip>('Trip', TripSchema);
