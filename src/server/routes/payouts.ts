import { Router } from 'express';
import { requireRole, auth } from '../middleware/auth';

const router = Router();

router.post('/run-weekly', auth(), requireRole('ADMIN'), async (_req, res) => {
  // TODO: trigger weekly payouts
  res.json({ ok: true });
});

export default router;
