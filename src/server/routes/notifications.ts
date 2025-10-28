import { Router } from 'express';
import { auth } from '../middleware/auth';
import { User } from '../models/User';

const router = Router();

router.post('/register-token', auth(), async (req: any, res) => {
  const { token } = req.body || {};
  if (!req.user) return res.status(401).json({ error: 'unauthorized' });
  if (!token || typeof token !== 'string') return res.status(400).json({ error: 'invalid token' });
  await User.updateOne({ _id: req.user.id }, { $addToSet: { fcmTokens: token } });
  res.json({ ok: true });
});

router.post('/unregister-token', auth(), async (req: any, res) => {
  const { token } = req.body || {};
  if (!req.user) return res.status(401).json({ error: 'unauthorized' });
  if (!token || typeof token !== 'string') return res.status(400).json({ error: 'invalid token' });
  await User.updateOne({ _id: req.user.id }, { $pull: { fcmTokens: token } });
  res.json({ ok: true });
});

export default router;
