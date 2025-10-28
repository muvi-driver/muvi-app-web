import { Router } from 'express';
import { z } from 'zod';
import { auth, requireRole } from '../middleware/auth';
import { User } from '../models/User';
import { Plan } from '../models/Plan';
import { Trip } from '../models/Trip';
import { Payment } from '../models/Payment';
import { Payout } from '../models/Payout';
import { sendTopic } from '@/server/services/fcm';
import { sendPush } from '@/server/services/fcm';
import { reconcilePayment } from '@/server/services/mercadopago';

const router = Router();

// Purge users and plans - ADMIN only
router.post('/purge', auth(true), requireRole('ADMIN'), async (_req, res) => {
  await Plan.deleteMany({});

// Health check: basic config visibility
router.get('/health', auth(true), requireRole('ADMIN'), async (_req, res) => {
  res.json({
    mpEnabled: !!process.env.MP_ACCESS_TOKEN,
    publicUrl: process.env.PUBLIC_URL || null,
    webhookUrl: process.env.MP_WEBHOOK_URL || null,
    fcmConfigured: !!process.env.FCM_SERVER_KEY,
  });
});
  await User.deleteMany({});
  res.json({ ok: true, message: 'Purged users and plans' });
});

// Read-only settings (safe subset)
router.get('/settings', auth(true), requireRole('ADMIN'), async (_req, res) => {
  const mask = (v?: string) => (v ? v.slice(0, 6) + '***' + v.slice(-4) : undefined);
  res.json({
    timezone: process.env.TZ || 'UTC',
    publicUrl: process.env.PUBLIC_URL || null,
    mpPublicKey: mask(process.env.MP_PUBLIC_KEY),
    mpWebhookUrl: process.env.MP_WEBHOOK_URL || null,
    orsEnabled: !!process.env.ORS_API_KEY,
    fcmConfigured: !!process.env.FCM_SERVER_KEY,
  });
});

// List users with basic filters and pagination
router.get('/users', auth(true), requireRole('ADMIN'), async (req, res) => {
  const { query = '', role, page = '1', pageSize = '10' } = req.query as any;
  const p = Math.max(parseInt(String(page)) || 1, 1);
  const ps = Math.min(Math.max(parseInt(String(pageSize)) || 10, 1), 100);
  const q: any = {};
  if (role) q.role = role;
  if (query) {
    q.$or = [
      { name: { $regex: String(query), $options: 'i' } },
      { email: { $regex: String(query), $options: 'i' } },
      { username: { $regex: String(query), $options: 'i' } },
    ];
  }
  const [items, total] = await Promise.all([
    User.find(q).sort({ createdAt: -1 }).skip((p - 1) * ps).limit(ps).lean(),
    User.countDocuments(q),
  ]);
  res.json({ items, total, page: p, pageSize: ps });
});

// User detail
router.get('/users/:id', auth(true), requireRole('ADMIN'), async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id).lean();
  if (!user) return res.status(404).json({ error: 'not found' });
  res.json(user);
});

// Approve/reject driver
router.patch('/drivers/:id/approval', auth(true), requireRole('ADMIN'), async (req, res) => {
  const paramsSchema = z.object({ id: z.string().min(1) });
  const bodySchema = z.object({ isApproved: z.boolean() });
  const ps = paramsSchema.safeParse(req.params);
  const bs = bodySchema.safeParse(req.body);
  if (!ps.success || !bs.success) return res.status(400).json({ error: 'invalid payload' });
  const { id } = ps.data;
  const { isApproved } = bs.data;
  const updated = await User.findByIdAndUpdate(id, { isApproved }, { new: true }).lean();
  if (!updated) return res.status(404).json({ error: 'not found' });
  res.json({ ok: true, user: updated });
});

// List plans with filters and pagination
router.get('/plans', auth(true), requireRole('ADMIN'), async (req, res) => {
  const { status, passenger, driver, page = '1', pageSize = '10' } = req.query as any;
  const p = Math.max(parseInt(String(page)) || 1, 1);
  const ps = Math.min(Math.max(parseInt(String(pageSize)) || 10, 1), 100);
  const q: any = {};
  if (status) q.status = status;
  if (passenger) q.passengerId = String(passenger);
  if (driver) q.driverId = String(driver);
  const [items, total] = await Promise.all([
    Plan.find(q).sort({ createdAt: -1 }).skip((p - 1) * ps).limit(ps).lean(),
    Plan.countDocuments(q),
  ]);
  res.json({ items, total, page: p, pageSize: ps });
});

// Assign or unassign a driver to a plan
router.post('/plans/:id/assign-driver', auth(true), requireRole('ADMIN'), async (req, res) => {
  const paramsSchema = z.object({ id: z.string().min(1) });
  const bodySchema = z.object({ driverId: z.string().min(1).optional() });
  const ps = paramsSchema.safeParse(req.params);
  const bs = bodySchema.safeParse(req.body);
  if (!ps.success || !bs.success) return res.status(400).json({ error: 'invalid payload' });
  const { id } = ps.data;
  const { driverId } = bs.data;
  if (driverId) {
    const driver = await User.findById(driverId).lean();
    if (!driver || driver.role !== 'DRIVER') return res.status(400).json({ error: 'invalid driverId' });
  }
  const updated = await Plan.findByIdAndUpdate(id, { driverId: driverId || undefined }, { new: true }).lean();
  if (!updated) return res.status(404).json({ error: 'not found' });
  try {
    if (driverId) await sendTopic(`user-${driverId}`, 'Nuevo plan asignado', `Se te asignó un plan: ${updated.name}`);
    await sendTopic(`user-${updated.passengerId}`, 'Actualización del plan', driverId ? 'Se asignó un conductor a tu plan.' : 'Se desasignó el conductor de tu plan.');
  } catch {}
  res.json({ ok: true, plan: updated });
});

// Update plan status
router.patch('/plans/:id/status', auth(true), requireRole('ADMIN'), async (req, res) => {
  const paramsSchema = z.object({ id: z.string().min(1) });
  const bodySchema = z.object({ status: z.enum(['PROPOSAL','CONFIRMED','COMPLETED']) });
  const ps = paramsSchema.safeParse(req.params);
  const bs = bodySchema.safeParse(req.body);
  if (!ps.success || !bs.success) return res.status(400).json({ error: 'invalid payload' });
  const { id } = ps.data;
  const { status } = bs.data;
  const updated = await Plan.findByIdAndUpdate(id, { status }, { new: true }).lean();
  if (!updated) return res.status(404).json({ error: 'not found' });
  try {
    await sendTopic(`user-${updated.passengerId}`, 'Estado del plan', `Tu plan ahora está: ${status}`);
    if (updated.driverId) await sendTopic(`user-${updated.driverId}`, 'Estado de plan asignado', `El plan ${updated.name} ahora está: ${status}`);
  } catch {}
  res.json({ ok: true, plan: updated });
});

// Trips list
router.get('/trips', auth(true), requireRole('ADMIN'), async (req, res) => {
  const { status, dateFrom, dateTo, driver, passenger, page = '1', pageSize = '10' } = req.query as any;
  const p = Math.max(parseInt(String(page)) || 1, 1);
  const ps = Math.min(Math.max(parseInt(String(pageSize)) || 10, 1), 100);
  const q: any = {};
  if (status) q.status = status;
  if (driver) q.driverId = String(driver);
  if (passenger) q.passengerId = String(passenger);
  if (dateFrom || dateTo) {
    q.scheduledTime = {} as any;
    if (dateFrom) (q.scheduledTime as any).$gte = String(dateFrom);
    if (dateTo) (q.scheduledTime as any).$lte = String(dateTo);
  }
  const [items, total] = await Promise.all([
    Trip.find(q).sort({ scheduledTime: 1 }).skip((p - 1) * ps).limit(ps).lean(),
    Trip.countDocuments(q),
  ]);
  res.json({ items, total, page: p, pageSize: ps });
});

// Create manual trip
router.post('/trips', auth(true), requireRole('ADMIN'), async (req, res) => {
  const bodySchema = z.object({
    passengerId: z.string().min(1),
    driverId: z.string().min(1).optional(),
    origin: z.object({ address: z.string().min(1), lat: z.number(), lng: z.number() }),
    destination: z.object({ address: z.string().min(1), lat: z.number(), lng: z.number() }),
    scheduledTime: z.string().min(1),
    status: z.enum(['PENDING_CONFIRMATION','SCHEDULED','DRIVER_ASSIGNED','DRIVER_EN_ROUTE','DRIVER_AT_PICKUP','IN_PROGRESS','COMPLETED','CANCELLED']).optional(),
    planId: z.string().min(1).optional(),
  });
  const bs = bodySchema.safeParse(req.body);
  if (!bs.success) return res.status(400).json({ error: 'invalid payload' });
  const created = await Trip.create({ ...bs.data, status: bs.data.status || 'SCHEDULED' });
  res.json({ ok: true, trip: created });
});

// Update trip status
router.patch('/trips/:id/status', auth(true), requireRole('ADMIN'), async (req, res) => {
  const paramsSchema = z.object({ id: z.string().min(1) });
  const bodySchema = z.object({ status: z.enum(['PENDING_CONFIRMATION','SCHEDULED','DRIVER_ASSIGNED','DRIVER_EN_ROUTE','DRIVER_AT_PICKUP','IN_PROGRESS','COMPLETED','CANCELLED']) });
  const ps = paramsSchema.safeParse(req.params);
  const bs = bodySchema.safeParse(req.body);
  if (!ps.success || !bs.success) return res.status(400).json({ error: 'invalid payload' });
  const { id } = ps.data; const { status } = bs.data;
  const updated = await Trip.findByIdAndUpdate(id, { status }, { new: true }).lean();
  if (!updated) return res.status(404).json({ error: 'not found' });
  try {
    await sendTopic(`user-${updated.passengerId}`, 'Estado del viaje', `Tu viaje ahora está: ${status}`);
    if (updated.driverId) await sendTopic(`user-${updated.driverId}`, 'Estado de viaje', `Un viaje asignado ahora está: ${status}`);
  } catch {}
  res.json({ ok: true, trip: updated });
});

// FCM test (topic)
router.post('/fcm/test-topic', auth(true), requireRole('ADMIN'), async (req, res) => {
  const { topic, title, body, data } = req.body || {};
  if (!topic || !title || !body) return res.status(400).json({ error: 'invalid payload' });
  try {
    await sendTopic(String(topic), String(title), String(body), (data && typeof data === 'object') ? data : {});
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'fcm_failed' });
  }
});

// FCM test (token)
router.post('/fcm/test-token', auth(true), requireRole('ADMIN'), async (req, res) => {
  const { token, title, body, data } = req.body || {};
  if (!token || !title || !body) return res.status(400).json({ error: 'invalid payload' });
  try {
    await sendPush(String(token), String(title), String(body), (data && typeof data === 'object') ? data : {});
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'fcm_failed' });
  }
});

// Dashboard stats
router.get('/stats', auth(true), requireRole('ADMIN'), async (_req, res) => {
  const [usersTotal, driversTotal, passengersTotal, adminsTotal] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ role: 'DRIVER' }),
    User.countDocuments({ role: 'PASSENGER' }),
    User.countDocuments({ role: 'ADMIN' }),
  ]);
  const [plansProposal, plansConfirmed, plansCompleted] = await Promise.all([
    Plan.countDocuments({ status: 'PROPOSAL' }),
    Plan.countDocuments({ status: 'CONFIRMED' }),
    Plan.countDocuments({ status: 'COMPLETED' }),
  ]);
  const since = new Date(); since.setDate(since.getDate() - 7);
  const [tripsScheduled, tripsCompleted, tripsInProgress] = await Promise.all([
    Trip.countDocuments({ status: 'SCHEDULED', createdAt: { $gte: since.toISOString() } as any }),
    Trip.countDocuments({ status: 'COMPLETED', createdAt: { $gte: since.toISOString() } as any }),
    Trip.countDocuments({ status: 'IN_PROGRESS', createdAt: { $gte: since.toISOString() } as any }),
  ]);
  res.json({
    users: { total: usersTotal, drivers: driversTotal, passengers: passengersTotal, admins: adminsTotal },
    plans: { proposal: plansProposal, confirmed: plansConfirmed, completed: plansCompleted },
    trips7d: { scheduled: tripsScheduled, completed: tripsCompleted, inProgress: tripsInProgress },
  });
});

// Payments list/detail
router.get('/payments', auth(true), requireRole('ADMIN'), async (req, res) => {
  const { status, passenger, plan, type, page = '1', pageSize = '10' } = req.query as any;
  const p = Math.max(parseInt(String(page)) || 1, 1);
  const ps = Math.min(Math.max(parseInt(String(pageSize)) || 10, 1), 100);
  const q: any = {};
  if (status) q.status = status;
  if (passenger) q.passengerId = String(passenger);
  if (plan) q.planId = String(plan);
  if (type) q.type = String(type);
  const [items, total] = await Promise.all([
    Payment.find(q).sort({ createdAt: -1 }).skip((p - 1) * ps).limit(ps).lean(),
    Payment.countDocuments(q),
  ]);
  res.json({ items, total, page: p, pageSize: ps });
});
router.get('/payments/:id', auth(true), requireRole('ADMIN'), async (req, res) => {
  const item = await Payment.findById(req.params.id).lean();
  if (!item) return res.status(404).json({ error: 'not found' });
  res.json(item);
});

router.post('/payments/:id/reconcile', auth(true), requireRole('ADMIN'), async (req, res) => {
  const p = await Payment.findById(req.params.id).lean();
  if (!p) return res.status(404).json({ error: 'not found' });
  if (!p.mpPaymentId) return res.status(400).json({ error: 'missing mpPaymentId' });
  const r = await reconcilePayment(p.mpPaymentId);
  if (!r.ok) return res.status(500).json({ error: 'reconcile failed' });
  const updated = await Payment.findById(req.params.id).lean();
  res.json({ ok: true, payment: updated });
});

// Payouts: generate, list, mark paid
router.post('/payouts/generate', auth(true), requireRole('ADMIN'), async (req, res) => {
  const querySchema = z.object({ week: z.string().regex(/^\d{4}-W\d{2}$/) });
  const qs = querySchema.safeParse(req.query);
  if (!qs.success) return res.status(400).json({ error: 'invalid week format' });
  const week = qs.data.week;
  // Get ISO week range
  const [yearStr, wStr] = String(week).split('-W');
  const year = Number(yearStr); const w = Number(wStr);
  const firstThursday = new Date(year, 0, 1);
  while (firstThursday.getDay() !== 4) firstThursday.setDate(firstThursday.getDate() + 1);
  const monday = new Date(firstThursday); monday.setDate(firstThursday.getDate() - 3 + (w - 1) * 7);
  const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6); sunday.setHours(23,59,59,999);
  // Aggregate trips completed in week per driver
  const trips = await Trip.find({ status: 'COMPLETED', createdAt: { $gte: monday.toISOString() as any, $lte: sunday.toISOString() as any } }).lean();
  const byDriver: Record<string, string[]> = {};
  for (const t of trips) {
    const d = String(t.driverId || ''); if (!d) continue;
    if (!byDriver[d]) byDriver[d] = [];
    byDriver[d].push(String((t as any)._id || ''));
  }
  const created: any[] = [];
  for (const [driverId, tripIds] of Object.entries(byDriver)) {
    const amount = tripIds.length * 1000; // simple flat amount per trip for demo
    const existing = await Payout.findOne({ driverId, weekIdentifier: week });
    if (existing) continue;
    const po = await Payout.create({ driverId, weekIdentifier: week, tripIds, amount, status: 'pending' });
    created.push(po);
  }
  res.json({ ok: true, created: created.length });
});

router.get('/payouts', auth(true), requireRole('ADMIN'), async (req, res) => {
  const { week, driver, status, page = '1', pageSize = '10' } = req.query as any;
  const p = Math.max(parseInt(String(page)) || 1, 1);
  const ps = Math.min(Math.max(parseInt(String(pageSize)) || 10, 1), 100);
  const q: any = {};
  if (week) q.weekIdentifier = String(week);
  if (driver) q.driverId = String(driver);
  if (status) q.status = String(status);
  const [items, total] = await Promise.all([
    Payout.find(q).sort({ createdAt: -1 }).skip((p - 1) * ps).limit(ps).lean(),
    Payout.countDocuments(q),
  ]);
  res.json({ items, total, page: p, pageSize: ps });
});

router.patch('/payouts/:id/mark-paid', auth(true), requireRole('ADMIN'), async (req, res) => {
  const updated = await Payout.findByIdAndUpdate(req.params.id, { status: 'paid' }, { new: true }).lean();
  if (!updated) return res.status(404).json({ error: 'not found' });
  res.json({ ok: true, payout: updated });
});

export default router;
