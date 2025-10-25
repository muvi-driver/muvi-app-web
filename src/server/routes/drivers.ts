import { Router } from 'express';
import { auth, requireRole } from '../middleware/auth';
import { Plan } from '../models/Plan';
import { Trip } from '../models/Trip';

const router = Router();

router.get('/proposals', auth(), requireRole('DRIVER'), async (_req, res) => {
  const items = await Plan.find({ status: 'PROPOSAL' }).sort({ createdAt: -1 }).lean();
  res.json({ items });
});

router.post('/proposals/:id/accept', auth(), requireRole('DRIVER'), async (req, res) => {
  const { id } = req.params;
  const driverId = (req as any).user?.id || '';
  const updated = await Plan.findByIdAndUpdate(id, { status: 'CONFIRMED', driverId }, { new: true });
  if (!updated) return res.status(404).json({ error: 'not found' });
  // Generate trips for the upcoming week
  const now = new Date();
  const monday = new Date(now);
  const day = monday.getDay(); // 0 Sun ... 6 Sat
  const diffToMonday = ((day + 6) % 7); // days since Monday
  monday.setDate(monday.getDate() - diffToMonday);
  for (const s of updated.schedule) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + s.dayOfWeek); // 0=Mon in UI assumed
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
  res.json({ id, accepted: true });
});

export default router;
