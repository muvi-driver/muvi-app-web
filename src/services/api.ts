import { Trip, User, UserRole, TripStatus, Driver, Payout, WeeklyPlan, Location, PlanStatus } from '@/types';
import { useNotificationStore } from '@/store/notificationStore';

// Support split dev servers: Vite app on any port and Express API configurable via env
const DEFAULT_API_BASE = '/api';
const API_BASE = (() => {
  // Highest priority: Vite env override
  const envBase = (import.meta as any)?.env?.VITE_API_BASE_URL as string | undefined;
  if (envBase) return envBase.replace(/\/$/, '');
  // Fallback heuristic for common local setup
  if (typeof window !== 'undefined') {
    const port = window.location.port;
    if (port === '3000') return 'http://localhost:3000/api';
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
  // If server mistakenly served HTML (e.g., Vite index.html), turn into a readable error
  const ct0 = res.headers.get('content-type') || '';
  if (ct0.includes('text/html')) {
    const html = await res.text();
    throw new Error('API no disponible o ruta incorrecta. Verifica VITE_API_BASE_URL.');
  }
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

  // Trips
  getTrips: async (_userId: string, role: UserRole): Promise<Trip[]> => {
    const res = await request<{ items: Trip[] }>(`/trips?role=${encodeURIComponent(role)}`);
    return res.items || [];
  },

  getTripsPaged: async (role: UserRole, params: { status?: TripStatus; page?: number; pageSize?: number } = {}) => {
    const q = new URLSearchParams();
    q.set('role', role);
    if (params.status) q.set('status', params.status);
    if (params.page) q.set('page', String(params.page));
    if (params.pageSize) q.set('pageSize', String(params.pageSize));
    return await request<{ items: Trip[]; total: number; page: number; pageSize: number }>(`/trips?${q.toString()}`);
  },

  updateTripStatus: async (tripId: string, status: TripStatus): Promise<Trip> => {
    const res = await request<any>(`/drivers/trips/${encodeURIComponent(tripId)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    useNotificationStore.getState().addNotification(`Viaje actualizado a: ${status}`, 'info');
    return res as unknown as Trip;
  },

  driverReportTrip: async (tripId: string, reason: string): Promise<{ ok: boolean; trip: any }> => {
    return await request<{ ok: boolean; trip: any }>(`/drivers/trips/${encodeURIComponent(tripId)}/report`, { method: 'POST', body: JSON.stringify({ reason }) });
  },

  // Plans
  getWeeklyPlans: async (userId: string, role: UserRole): Promise<WeeklyPlan[]> => {
    const res = await request<{ items: any[] }>(`/plans?userId=${encodeURIComponent(userId)}&role=${encodeURIComponent(role)}`);
    // Normalize Mongo documents to WeeklyPlan shape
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
    // Primary: OpenRouteService
    try {
      const response = await fetch('https://api.openrouteservice.org/v2/directions/driving-car', {
        method: 'POST',
        headers: { 'Authorization': ORS_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ coordinates: [[origin.lng, origin.lat], [destination.lng, destination.lat]] })
      });
      if (response.ok) {
        const data = await response.json();
        const route = data.routes?.[0];
        if (route) {
          const distanceMeters = route.summary.distance;
          const durationSeconds = route.summary.duration;
          const routeGeometry = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);
          return { distanceKm: parseFloat((distanceMeters / 1000).toFixed(2)), etaMinutes: Math.round(durationSeconds / 60), routeGeometry };
        }
      }
      throw new Error('ORS failed');
    } catch (error) {
      console.warn('ORS routing failed, trying OSRM fallback...', error);
      // Fallback: OSRM public routing
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('OSRM failed');
        const data = await res.json();
        const route = data.routes?.[0];
        if (!route) throw new Error('OSRM no route');
        const distanceMeters = route.distance;
        const durationSeconds = route.duration;
        const routeGeometry = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);
        return { distanceKm: parseFloat((distanceMeters / 1000).toFixed(2)), etaMinutes: Math.round(durationSeconds / 60), routeGeometry };
      } catch (e) {
        console.error('OSRM fallback failed, using straight line as last resort', e);
        return { distanceKm: Math.random() * 20 + 5, etaMinutes: Math.random() * 30 + 10, routeGeometry: [[origin.lat, origin.lng], [destination.lat, destination.lng]] };
      }
    }
  },

  geocodeAddress: async (address: string): Promise<Location | null> => {
    // Primary: ORS geocoding
    try {
      const response = await fetch(`https://api.openrouteservice.org/geocode/search?api_key=${ORS_API_KEY}&text=${encodeURIComponent(address)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.features?.length > 0) {
          const [lng, lat] = data.features[0].geometry.coordinates;
          const foundAddress = data.features[0].properties.label;
          return { lat, lng, address: foundAddress };
        }
      }
      throw new Error('ORS geocode failed');
    } catch (error) {
      console.warn('ORS geocoding failed, trying Nominatim fallback...', error);
      // Fallback: Nominatim
      try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;
        const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
        if (!res.ok) throw new Error('Nominatim failed');
        const arr = await res.json();
        if (!Array.isArray(arr) || arr.length === 0) return null;
        const item = arr[0];
        return { lat: parseFloat(item.lat), lng: parseFloat(item.lon), address: item.display_name };
      } catch (e) {
        console.error('Nominatim fallback failed');
        return null;
      }
    }
  },

  reverseGeocode: async (lat: number, lng: number): Promise<Location | null> => {
    // Primary: ORS reverse
    try {
      const response = await fetch(`https://api.openrouteservice.org/geocode/reverse?api_key=${ORS_API_KEY}&point.lon=${lng}&point.lat=${lat}`);
      if (response.ok) {
        const data = await response.json();
        if (data.features?.length > 0) {
          const foundAddress = data.features[0].properties.label;
          return { lat, lng, address: foundAddress };
        }
      }
      throw new Error('ORS reverse failed');
    } catch (error) {
      console.warn('ORS reverse failed, trying Nominatim fallback...');
      // Fallback: Nominatim
      try {
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
        const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
        if (!res.ok) throw new Error('Nominatim reverse failed');
        const data = await res.json();
        const addr = data.display_name || data.name;
        return addr ? { lat, lng, address: addr } : null;
      } catch (e) {
        console.error('Nominatim reverse fallback failed');
        return null;
      }
    }
  },

  // Admin ops
  adminPurge: async (): Promise<{ ok: boolean; message: string }> => {
    return await request<{ ok: boolean; message: string }>(`/admin/purge`, { method: 'POST' });
  },

  // Plan recargos (read/update)
  getPlanRecargo: async (planId: string): Promise<{ planId: string; demoraMinutes: number; paradasCount: number; peajesTotal: number; total: number }> => {
    return await request(`/plans/${encodeURIComponent(planId)}/recargo`);
  },
  setPlanRecargo: async (planId: string, data: { demoraMinutes?: number; paradasCount?: number; peajesTotal?: number }): Promise<{ planId: string; demoraMinutes: number; paradasCount: number; peajesTotal: number; total: number }> => {
    return await request(`/plans/${encodeURIComponent(planId)}/recargo`, { method: 'POST', body: JSON.stringify(data) });
  },

  // Admin Users
  adminListUsers: async (params: { query?: string; role?: UserRole; page?: number; pageSize?: number } = {}) => {
    const q = new URLSearchParams();
    if (params.query) q.set('query', params.query);
    if (params.role) q.set('role', params.role);
    if (params.page) q.set('page', String(params.page));
    if (params.pageSize) q.set('pageSize', String(params.pageSize));
    return await request<{ items: User[]; total: number; page: number; pageSize: number }>(`/admin/users?${q.toString()}`);
  },
  adminGetUser: async (id: string) => {
    return await request<User>(`/admin/users/${id}`);
  },
  adminDriverApproval: async (id: string, isApproved: boolean) => {
    return await request<{ ok: boolean; user: User }>(`/admin/drivers/${id}/approval`, { method: 'PATCH', body: JSON.stringify({ isApproved }) });
  },

  // Admin Plans
  adminListPlans: async (params: { status?: PlanStatus | 'ANY'; passenger?: string; driver?: string; page?: number; pageSize?: number } = {}) => {
    const q = new URLSearchParams();
    if (params.status && params.status !== 'ANY') q.set('status', String(params.status));
    if (params.passenger) q.set('passenger', params.passenger);
    if (params.driver) q.set('driver', params.driver);
    if (params.page) q.set('page', String(params.page));
    if (params.pageSize) q.set('pageSize', String(params.pageSize));
    return await request<{ items: WeeklyPlan[]; total: number; page: number; pageSize: number }>(`/admin/plans?${q.toString()}`);
  },
  adminAssignDriver: async (planId: string, driverId?: string) => {
    return await request<{ ok: boolean; plan: WeeklyPlan }>(`/admin/plans/${planId}/assign-driver`, { method: 'POST', body: JSON.stringify({ driverId }) });
  },
  adminUpdatePlanStatus: async (planId: string, status: PlanStatus) => {
    return await request<{ ok: boolean; plan: WeeklyPlan }>(`/admin/plans/${planId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },

  // Admin Trips
  adminListTrips: async (params: { status?: TripStatus; dateFrom?: string; dateTo?: string; driver?: string; passenger?: string; page?: number; pageSize?: number } = {}) => {
    const q = new URLSearchParams();
    if (params.status) q.set('status', params.status);
    if (params.dateFrom) q.set('dateFrom', params.dateFrom);
    if (params.dateTo) q.set('dateTo', params.dateTo);
    if (params.driver) q.set('driver', params.driver);
    if (params.passenger) q.set('passenger', params.passenger);
    if (params.page) q.set('page', String(params.page));
    if (params.pageSize) q.set('pageSize', String(params.pageSize));
    return await request<{ items: Trip[]; total: number; page: number; pageSize: number }>(`/admin/trips?${q.toString()}`);
  },
  adminCreateTrip: async (data: { passengerId: string; driverId?: string; origin: { address: string; lat: number; lng: number }; destination: { address: string; lat: number; lng: number }; scheduledTime: string; status?: TripStatus; planId?: string; }) => {
    return await request<{ ok: boolean; trip: Trip }>(`/admin/trips`, { method: 'POST', body: JSON.stringify(data) });
  },
  adminUpdateTripStatus: async (id: string, status: TripStatus) => {
    return await request<{ ok: boolean; trip: Trip }>(`/admin/trips/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },

  // Admin Dashboard
  adminGetStats: async (): Promise<{ users: any; plans: any; trips7d: any }> => {
    return await request<{ users: any; plans: any; trips7d: any }>(`/admin/stats`);
  },
  adminGetSettings: async (): Promise<{ timezone: string; publicUrl: string | null; mpPublicKey?: string; mpWebhookUrl?: string | null; orsEnabled: boolean; fcmConfigured: boolean }> => {
    return await request(`/admin/settings`);
  },

  // Admin Health & FCM tests
  adminHealth: async (): Promise<{ mpEnabled: boolean; publicUrl: string | null; webhookUrl: string | null; fcmConfigured: boolean }> => {
    return await request(`/admin/health`);
  },
  adminFcmTestTopic: async (topic: string, title: string, body: string, data: Record<string, string> = {}) => {
    return await request<{ ok: boolean }>(`/admin/fcm/test-topic`, { method: 'POST', body: JSON.stringify({ topic, title, body, data }) });
  },
  adminFcmTestToken: async (token: string, title: string, body: string, data: Record<string, string> = {}) => {
    return await request<{ ok: boolean }>(`/admin/fcm/test-token`, { method: 'POST', body: JSON.stringify({ token, title, body, data }) });
  },

  // Notifications
  registerFcmToken: async (token: string) => {
    return await request<{ ok: boolean }>(`/notifications/register-token`, { method: 'POST', body: JSON.stringify({ token }) });
  },
  unregisterFcmToken: async (token: string) => {
    return await request<{ ok: boolean }>(`/notifications/unregister-token`, { method: 'POST', body: JSON.stringify({ token }) });
  },

  // Admin Payments
  adminListPayments: async (params: { status?: 'pending'|'approved'|'rejected'; passenger?: string; plan?: string; type?: 'reservation'|'balance'; page?: number; pageSize?: number } = {}) => {
    const q = new URLSearchParams();
    if (params.status) q.set('status', params.status);
    if (params.passenger) q.set('passenger', params.passenger);
    if (params.plan) q.set('plan', params.plan);
    if (params.type) q.set('type', params.type);
    if (params.page) q.set('page', String(params.page));
    if (params.pageSize) q.set('pageSize', String(params.pageSize));
    return await request<{ items: any[]; total: number; page: number; pageSize: number }>(`/admin/payments?${q.toString()}`);
  },
  adminGetPayment: async (id: string) => {
    return await request<any>(`/admin/payments/${id}`);
  },
  adminReconcilePayment: async (id: string) => {
    return await request<{ ok: boolean; payment: any }>(`/admin/payments/${id}/reconcile`, { method: 'POST' });
  },

  // Admin Payouts
  adminGeneratePayouts: async (week: string) => {
    return await request<{ ok: boolean; created: number }>(`/admin/payouts/generate?week=${encodeURIComponent(week)}`, { method: 'POST' });
  },
  adminListPayouts: async (params: { week?: string; driver?: string; status?: 'pending'|'paid'; page?: number; pageSize?: number } = {}) => {
    const q = new URLSearchParams();
    if (params.week) q.set('week', params.week);
    if (params.driver) q.set('driver', params.driver);
    if (params.status) q.set('status', params.status);
    if (params.page) q.set('page', String(params.page));
    if (params.pageSize) q.set('pageSize', String(params.pageSize));
    return await request<{ items: any[]; total: number; page: number; pageSize: number }>(`/admin/payouts?${q.toString()}`);
  },
  adminMarkPayoutPaid: async (id: string) => {
    return await request<{ ok: boolean; payout: any }>(`/admin/payouts/${id}/mark-paid`, { method: 'PATCH' });
  },
}