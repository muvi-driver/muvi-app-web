export enum UserRole {
  PASSENGER = 'PASSENGER',
  DRIVER = 'DRIVER',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  paymentMethod?: {
    last4: string;
    brand: string;
  };
}

export enum TripStatus {
  PENDING_CONFIRMATION = 'PENDING_CONFIRMATION',
  SCHEDULED = 'SCHEDULED',
  DRIVER_ASSIGNED = 'DRIVER_ASSIGNED',
  DRIVER_EN_ROUTE = 'DRIVER_EN_ROUTE',
  DRIVER_AT_PICKUP = 'DRIVER_AT_PICKUP',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface Location {
  address: string;
  lat: number;
  lng: number;
}

export interface RecargoEvent {
  id: string;
  type: 'demora>30' | 'paradaLarga';
  timestamp: string;
  amount: number;
}

export interface PriceDetail {
  kmRedondeado: number;
  tarifaKm: number;
  franja: string;
  subtotalBase: number;
  markupPasajero9: number;
  descuentoConductor9: number;
  totalVisiblePasajero: number;
  totalVisibleConductor: number;
  anticipo50: number;
  saldo50: number;
  recargos: number;
  totalFinalPasajero: number;
  totalLiquidarConductor: number;
  datetimeInicio: string;
  timezone: string;
}

export interface Trip {
  id: string;
  passengerId: string;
  driverId?: string;
  origin: Location;
  destination: Location;
  scheduledTime: string;
  actualStartTime?: string;
  actualEndTime?: string;
  status: TripStatus;
  distanceKm: number;
  priceDetail: PriceDetail;
  recargoEvents: RecargoEvent[];
  planId?: string; // Link to the weekly plan
  routeGeometry?: number[][]; // [[lat, lng], [lat, lng], ...]
}

export interface PlanTripDefinition {
    dayOfWeek: number;
    time: string;
    origin: Location;
    destination: Location;
}

export enum PlanStatus {
    PROPOSAL = 'PROPOSAL',
    CONFIRMED = 'CONFIRMED',
    COMPLETED = 'COMPLETED'
}

export interface WeeklyPlan {
  id: string;
  passengerId: string;
  passengerName: string; // Denormalized for proposal display
  driverId?: string;
  name: string;
  status: PlanStatus;
  schedule: PlanTripDefinition[];
  isActive: boolean;
  pausedWeeks: string[]; // e.g., ["2024-W34"]
  passengerRating?: number; // 1-5 stars
  driverRating?: number; // 1-5 stars
}

export interface Driver {
    id: string; // Corresponds to user.id
    name: string;
    vehicle: string;
    licensePlate: string;
    rating: number;
    profilePictureUrl: string;
    isAvailable: boolean;
}

export interface DriverDocument {
    type: 'license' | 'registration' | 'insurance';
    url: string;
    status: 'pending' | 'approved' | 'rejected';
}

export interface DriverProfile {
    id: string; // Corresponds to user.id
    user: User;
    documents: DriverDocument[];
    kycStatus: 'pending' | 'approved' | 'rejected';
}

export interface Payout {
  id:string;
  driverId: string;
  amount: number;
  date: string;
  tripIds: string[];
  status: 'paid' | 'pending';
  weekIdentifier: string; // e.g., "2024-W34"
}

export type NotificationType = 'success' | 'error' | 'info';

export interface Notification {
  id: number;
  message: string;
  type: NotificationType;
}