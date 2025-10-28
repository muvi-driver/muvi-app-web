import { Router } from 'express';
import { auth } from '../middleware/auth';
import { Plan } from '../models/Plan';
import { Recargo } from '../models/Recargo';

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

// Recargo endpoints (read/update)
router.get('/:id/recargo', auth(), async (req, res) => {
  try {
    const r = await Recargo.findOne({ planId: String(req.params.id) }).lean();
    res.json(r || { planId: String(req.params.id), demoraMinutes: 0, paradasCount: 0, peajesTotal: 0, total: 0 });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/:id/recargo', auth(), async (req, res) => {
  try {
    const { demoraMinutes = 0, paradasCount = 0, peajesTotal = 0 } = req.body || {};
    // Simple policy: demora cobrada a partir de 10 min, $80 por minuto adicional; $500 por parada; peajes según monto informado
    const extraDelay = Math.max(0, Number(demoraMinutes) - 10);
    const total = Math.max(0, Math.round(extraDelay * 80 + Number(paradasCount) * 500 + Number(peajesTotal)));
    const updated = await Recargo.findOneAndUpdate(
      { planId: String(req.params.id) },
      { $set: { demoraMinutes: Number(demoraMinutes) || 0, paradasCount: Number(paradasCount) || 0, peajesTotal: Number(peajesTotal) || 0, total } },
      { upsert: true, new: true }
    ).lean();
    res.json(updated);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
