import { Router } from 'express';
import { auth } from '../middleware/auth';
import { Trip } from '../models/Trip';

const router = Router();

// List trips for the authenticated user by role
// GET /trips?role=PASSENGER|DRIVER&status=...&page=1&pageSize=10
router.get('/', auth(), async (req, res) => {
  try {
    const role = String((req.query.role as string) || '').toUpperCase();
    const status = (req.query.status as string) || '';
    const page = Math.max(parseInt(String(req.query.page || '1')) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(String(req.query.pageSize || '50')) || 50, 1), 100);
    const userId = String((req as any).user?.id || '');
    if (!userId) return res.status(401).json({ error: 'unauthorized' });

    const q: any = {};
    if (role === 'PASSENGER') q.passengerId = userId;
    else if (role === 'DRIVER') q.driverId = userId;
    else return res.status(400).json({ error: 'invalid role' });
    if (status) q.status = status;

    const [items, total] = await Promise.all([
      Trip.find(q).sort({ scheduledTime: 1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
      Trip.countDocuments(q),
    ]);
    res.json({ items, total, page, pageSize });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
