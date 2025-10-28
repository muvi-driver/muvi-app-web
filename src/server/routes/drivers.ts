import { Router } from 'express';
import { auth, requireRole } from '../middleware/auth';
import { Plan } from '../models/Plan';
import { Trip } from '../models/Trip';
import { sendTopic } from '@/server/services/fcm';

const router = Router();

router.get('/proposals', auth(), requireRole('DRIVER'), async (_req, res) => {
  const items = await Plan.find({ status: 'PROPOSAL' }).sort({ createdAt: -1 }).lean();
  res.json({ items });
});

router.post('/proposals/:id/accept', auth(), requireRole('DRIVER'), async (req, res) => {
  const { id } = req.params;
  const driverId = (req as any).user?.id || '';
  // Load plan to validate
  const plan = await Plan.findById(id);
  if (!plan) return res.status(404).json({ error: 'not found' });
  // Compute candidate trip datetimes for the upcoming week
  const now = new Date();
  const monday = new Date(now);
  const day = monday.getDay(); // 0 Sun ... 6 Sat
  const diffToMonday = ((day + 6) % 7); // days since Monday
  monday.setDate(monday.getDate() - diffToMonday);
  const candidates: Date[] = [];
  for (const s of plan.schedule) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + s.dayOfWeek);
    const [hh, mm] = String(s.time || '08:00').split(':');
    date.setHours(Number(hh || 8), Number(mm || 0), 0, 0);
    if (date.getTime() <= now.getTime()) continue;
    candidates.push(date);
  }
  // Check for overlaps: conflict if another trip is within ±60 minutes
  if (candidates.length > 0) {
    const weekStart = new Date(monday);
    const weekEnd = new Date(monday); weekEnd.setDate(weekEnd.getDate() + 7);
    const existing = await Trip.find({ driverId, scheduledTime: { $gte: weekStart.toISOString(), $lte: weekEnd.toISOString() } }).lean();
    const hasConflict = candidates.some(cand => existing.some(ex => Math.abs(new Date(String(ex.scheduledTime)).getTime() - cand.getTime()) < 60 * 60 * 1000));
    if (hasConflict) return res.status(400).json({ error: 'conflict', message: 'Conflicto de horarios con viajes existentes' });
  }
  // No conflicts: accept and generate trips
  const updated = await Plan.findByIdAndUpdate(id, { status: 'CONFIRMED', driverId }, { new: true });
  if (!updated) return res.status(404).json({ error: 'not found' });
  for (const s of updated.schedule) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + s.dayOfWeek);
    const [hh, mm] = String(s.time || '08:00').split(':');
    date.setHours(Number(hh || 8), Number(mm || 0), 0, 0);
    if (date.getTime() <= now.getTime()) continue;
    await Trip.create({
      passengerId: updated.passengerId,
      driverId: driverId,
      origin: s.origin,
      destination: s.destination,
      scheduledTime: date.toISOString(),
      status: 'DRIVER_ASSIGNED',
      planId: String(updated._id),
    });
  }
  // Notify passenger
  try { await sendTopic(`user-${updated.passengerId}`, 'Plan aceptado', 'Tu plan semanal fue aceptado por un conductor.'); } catch {}
  res.json({ id, accepted: true });
});

// Update trip status by driver (must own the trip)
router.patch('/trips/:id/status', auth(), requireRole('DRIVER'), async (req, res) => {
  const driverId = (req as any).user?.id || '';
  const { id } = req.params;
  const { status } = req.body || {};
  const allowed = ['DRIVER_EN_ROUTE','DRIVER_AT_PICKUP','IN_PROGRESS','COMPLETED','CANCELLED'];
  if (!allowed.includes(String(status))) return res.status(400).json({ error: 'invalid status' });
  const trip = await Trip.findById(id);
  if (!trip) return res.status(404).json({ error: 'not found' });
  if (String(trip.driverId || '') !== String(driverId)) return res.status(403).json({ error: 'forbidden' });
  trip.status = status as any;
  await trip.save();
  try { await sendTopic(`user-${trip.passengerId}`, 'Estado del viaje', `El viaje fue actualizado: ${status}`); } catch {}
  res.json(trip.toObject());
});

// Report problem and cancel trip
router.post('/trips/:id/report', auth(), requireRole('DRIVER'), async (req, res) => {
  const driverId = (req as any).user?.id || '';
  const { id } = req.params;
  const { reason } = req.body || {};
  const trip = await Trip.findById(id);
  if (!trip) return res.status(404).json({ error: 'not found' });
  if (String(trip.driverId || '') !== String(driverId)) return res.status(403).json({ error: 'forbidden' });
  trip.status = 'CANCELLED';
  (trip as any).cancelReason = String(reason || '');
  await trip.save();
  try { await sendTopic(`user-${trip.passengerId}`, 'Viaje cancelado', 'Tu conductor reportó un problema y el viaje fue cancelado.'); } catch {}
  res.json({ ok: true, trip: trip.toObject() });
});

export default router;
