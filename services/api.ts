import { Trip, User, UserRole, TripStatus, Driver, Payout, WeeklyPlan, Location, PlanStatus } from '../types';
import { useNotificationStore } from '../store/notificationStore';

// Support split dev servers: Vite app on 3000 and Express API on 3001
const DEFAULT_API_BASE = '/api';
const API_BASE = (() => {
  if (typeof window !== 'undefined') {
    const port = window.location.port;
    if (port === '3000') return 'http://localhost:3001/api';
  }
  return DEFAULT_API_BASE;
})();
const ORS_API_KEY = 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjljYmFhMjkzNmQ2ZDRmMTI5ZDU5Zjk0NWNhMDZmMGRiIiwiaCI6Im11cm11cjY0In0';

let accessToken: string | null = null;
let refreshToken: string | null = null;

async function rawRequest(path: string, options: RequestInit = {}) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(options.headers as any) };
  if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  return res;
}

async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const res = await rawRequest(path, options);
  if (!res.ok) {
    if (res.status === 401 && retry && refreshToken) {
      try {
        const rr = await fetch(`${API_BASE}/auth/refresh`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh: refreshToken }) });
        if (rr.ok) {
          const data = await rr.json();
          accessToken = data.token;
          const res2 = await rawRequest(path, options);
          if (res2.ok) {
            const ct2 = res2.headers.get('content-type') || '';
            return (ct2.includes('application/json') ? await res2.json() : (undefined as any)) as T;
          }
        }
      } catch {}
    }
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  const ct = res.headers.get('content-type') || '';
  return (ct.includes('application/json') ? await res.json() : (undefined as any)) as T;
}

export const api = {
  // Auth
  authenticate: async (email: string, password?: string): Promise<User | null> => {
    if (!password) return null;
    const data = await request<{ token: string; refresh: string; role: UserRole }>(`/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    accessToken = data.token;
    refreshToken = data.refresh;
    // Minimal user shape until profile endpoint exists
    return { id: email, email, name: email.split('@')[0], role: data.role };
  },

  registerUser: async (data: { email: string; name: string; role: UserRole; password?: string; vehicle?: string; licensePlate?: string }): Promise<User> => {
    const res = await request<{ token: string; refresh: string; role: UserRole }>(`/auth/register`, { method: 'POST', body: JSON.stringify(data) });
    accessToken = res.token;
    refreshToken = res.refresh;
    return { id: data.email, email: data.email, name: data.name, role: data.role };
  },

  // Trips (placeholders to avoid localStorage; to be implemented server-side later)
  getTrips: async (_userId: string, _role: UserRole): Promise<Trip[]> => {
    return [];
  },

  updateTripStatus: async (_tripId: string, status: TripStatus): Promise<Trip> => {
    useNotificationStore.getState().addNotification(`Viaje actualizado a: ${status}`, 'info');
    throw new Error('Not implemented');
  },

  // Plans
  getWeeklyPlans: async (userId: string, role: UserRole): Promise<WeeklyPlan[]> => {
    const res = await request<{ items: WeeklyPlan[] }>(`/plans?userId=${encodeURIComponent(userId)}&role=${encodeURIComponent(role)}`);
    return res.items;
  },

  createWeeklyPlan: async (planData: Omit<WeeklyPlan, 'id'|'status'>): Promise<WeeklyPlan> => {
    const payload = {
      passengerId: planData.passengerId,
      passengerName: planData.passengerName,
      name: planData.name,
      schedule: planData.schedule,
    };
    const created = await request<{ id: string }>(`/plans`, { method: 'POST', body: JSON.stringify(payload) });
    return { ...(planData as any), id: created.id, status: PlanStatus.PROPOSAL };
  },

  getPlanProposals: async (): Promise<WeeklyPlan[]> => {
    const res = await request<{ items: any[] }>(`/drivers/proposals`);
    // Normalize Mongo documents: map _id -> id
    return (res.items || []).map((it: any) => ({
      id: String(it._id || it.id),
      name: it.name || '',
      passengerId: String(it.passengerId || ''),
      passengerName: it.passengerName || '',
      driverId: it.driverId ? String(it.driverId) : undefined,
      status: it.status,
      schedule: it.schedule || [],
      isActive: Boolean(it.isActive),
      pausedWeeks: it.pausedWeeks || [],
    })) as WeeklyPlan[];
  },

  acceptWeeklyPlan: async (planId: string, _driverId: string): Promise<WeeklyPlan> => {
    await request(`/drivers/proposals/${planId}/accept`, { method: 'POST' });
    useNotificationStore.getState().addNotification('¡Plan semanal aceptado!', 'success');
    return { id: planId, name: '', isActive: true, passengerId: '', passengerName: '', status: PlanStatus.CONFIRMED, schedule: [], pausedWeeks: [] };
  },

  // Payments
  payReservation: async (planId: string) => {
    return await request<any>(`/payments/reservation/${encodeURIComponent(planId)}`, { method: 'POST' });
  },
  payBalance: async (planId: string) => {
    return await request<any>(`/payments/balance/${encodeURIComponent(planId)}`, { method: 'POST' });
  },

  ratePlan: async (_planId: string, _role: UserRole, _rating: number): Promise<WeeklyPlan> => {
    throw new Error('Not implemented');
  },

  setDriverAvailability: async (_driverId: string, _isAvailable: boolean): Promise<Driver> => {
    throw new Error('Not implemented');
  },

  getUserProfile: async (_userId: string): Promise<User> => {
    throw new Error('Not implemented');
  },

  getDriverProfile: async (_driverId: string): Promise<Driver> => {
    throw new Error('Not implemented');
  },

  getDriverPayouts: async (_driverId: string): Promise<Payout[]> => {
    return [];
  },

  // External services preserved
  getDistanceAndEta: async (origin: Location, destination: Location): Promise<{ distanceKm: number; etaMinutes: number; routeGeometry: number[][] }> => {
    try {
      const response = await fetch('https://api.openrouteservice.org/v2/directions/driving-car', {
        method: 'POST',
        headers: { 'Authorization': ORS_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ coordinates: [[origin.lng, origin.lat], [destination.lng, destination.lat]] })
      });
      if (!response.ok) throw new Error('Network response was not ok.');
      const data = await response.json();
      const route = data.routes[0];
      const distanceMeters = route.summary.distance;
      const durationSeconds = route.summary.duration;
      const routeGeometry = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);
      return { distanceKm: parseFloat((distanceMeters / 1000).toFixed(2)), etaMinutes: Math.round(durationSeconds / 60), routeGeometry };
    } catch (error) {
      console.error('Error fetching route from ORS, falling back to mock:', error);
      return { distanceKm: Math.random() * 20 + 5, etaMinutes: Math.random() * 30 + 10, routeGeometry: [[origin.lat, origin.lng], [destination.lat, destination.lng]] };
    }
  },

  geocodeAddress: async (address: string): Promise<Location | null> => {
    try {
      const response = await fetch(`https://api.openrouteservice.org/geocode/search?api_key=${ORS_API_KEY}&text=${encodeURIComponent(address)}`);
      if (!response.ok) throw new Error('Geocoding failed');
      const data = await response.json();
      if (data.features.length === 0) return null;
      const [lng, lat] = data.features[0].geometry.coordinates;
      const foundAddress = data.features[0].properties.label;
      return { lat, lng, address: foundAddress };
    } catch (error) {
      console.error('Geocoding failed:', error);
      return null;
    }
  },

  reverseGeocode: async (lat: number, lng: number): Promise<Location | null> => {
    try {
      const response = await fetch(`https://api.openrouteservice.org/geocode/reverse?api_key=${ORS_API_KEY}&point.lon=${lng}&point.lat=${lat}`);
      if (!response.ok) throw new Error('Reverse geocoding failed');
      const data = await response.json();
      if (data.features.length === 0) return null;
      const foundAddress = data.features[0].properties.label;
      return { lat, lng, address: foundAddress };
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
      return null;
    }
  },

  // Admin ops
  adminPurge: async (): Promise<{ ok: boolean; message: string }> => {
    return await request<{ ok: boolean; message: string }>(`/admin/purge`, { method: 'POST' });
  },
};