import { Router } from 'express';
import { auth } from '../middleware/auth';
import { Plan } from '../models/Plan';

const router = Router();

router.get('/', auth(), async (req, res) => {
  const { userId, role } = req.query as any;
  const filter: any = {};
  if (userId && role === 'PASSENGER') filter.passengerId = String(userId);
  if (userId && role === 'DRIVER') filter.driverId = String(userId);
  const items = await Plan.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ items });
});

router.post('/', auth(), (req, res) => {
  const { passengerId, passengerName, name, schedule } = req.body || {};
  if (!passengerId || !passengerName || !name || !schedule) return res.status(400).json({ error: 'missing fields' });
  Plan.create({ passengerId, passengerName, name, schedule, status: 'PROPOSAL', isActive: true, pausedWeeks: [] })
    .then((plan) => res.status(201).json({ id: plan._id.toString() }))
    .catch((e) => res.status(500).json({ error: e.message }));
});

router.get('/:id', auth(false), (req, res) => {
  const id = req.params.id;
  Plan.findById(id).then((plan) => {
    if (!plan) return res.status(404).json({ error: 'not found' });
    res.json(plan);
  }).catch((e) => res.status(500).json({ error: e.message }));
});

export default router;
