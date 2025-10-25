import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';

const router = Router();

router.post('/register', async (req, res) => {
  const { email, password, role, name } = req.body || {};
  if (!email || !password || !role || !name) return res.status(400).json({ error: 'email/password/name/role required' });
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ error: 'user exists' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, name, role, passwordHash });
  const token = jwt.sign({ role: user.role, sub: user._id.toString() }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '15m' });
  const refresh = jwt.sign({ role: user.role, sub: user._id.toString() }, process.env.JWT_REFRESH_SECRET || 'dev_refresh', { expiresIn: '7d' });
  res.json({ token, refresh, role: user.role });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email/password required' });
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });
  const token = jwt.sign({ role: user.role, sub: user._id.toString() }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '15m' });
  const refresh = jwt.sign({ role: user.role, sub: user._id.toString() }, process.env.JWT_REFRESH_SECRET || 'dev_refresh', { expiresIn: '7d' });
  res.json({ token, refresh, role: user.role });
});

router.post('/refresh', async (req, res) => {
  const { refresh } = req.body || {};
  if (!refresh) return res.status(400).json({ error: 'refresh token required' });
  try {
    const payload = jwt.verify(refresh, process.env.JWT_REFRESH_SECRET || 'dev_refresh') as any;
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ error: 'invalid refresh' });
    const token = jwt.sign({ role: user.role, sub: user._id.toString() }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '15m' });
    res.json({ token });
  } catch {
    return res.status(401).json({ error: 'invalid refresh' });
  }
});

export default router;
