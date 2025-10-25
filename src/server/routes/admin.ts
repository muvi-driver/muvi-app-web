import { Router } from 'express';
import { auth, requireRole } from '../middleware/auth';
import { User } from '../models/User';
import { Plan } from '../models/Plan';

const router = Router();

// Purge users and plans - ADMIN only
router.post('/purge', auth(true), requireRole('ADMIN'), async (_req, res) => {
  await Plan.deleteMany({});
  await User.deleteMany({});
  res.json({ ok: true, message: 'Purged users and plans' });
});

export default router;
