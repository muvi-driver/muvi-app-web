import { Router } from 'express';
import { auth } from '../middleware/auth';
import { mpCreateReservationPayment, mpCreateBalancePayment, mpWebhookHandler } from '@/server/services/mercadopago';
import { Plan } from '../models/Plan';

const router = Router();

router.post('/reservation/:planId', auth(), async (req: any, res, next) => {
  try {
    const plan = await Plan.findById(req.params.planId).lean();
    if (!plan) return res.status(404).json({ error: 'not_found' });
    if (!req.user || req.user.role !== 'PASSENGER') return res.status(401).json({ error: 'unauthorized' });
    if (String(plan.passengerId) !== String(req.user.id)) return res.status(403).json({ error: 'PA_UNAUTHORIZED_RESULT_FROM_POLICIES' });
    if (String(plan.status) !== 'PROPOSAL') return res.status(400).json({ error: 'invalid_plan_status' });
    const pref = await mpCreateReservationPayment(req.params.planId) as any;
    if (pref && pref.disabled) return res.status(503).json({ error: 'MP_DISABLED' });
    res.json(pref);
  } catch (e) { next(e); }
});

router.post('/balance/:planId', auth(), async (req: any, res, next) => {
  try {
    const plan = await Plan.findById(req.params.planId).lean();
    if (!plan) return res.status(404).json({ error: 'not_found' });
    if (!req.user || req.user.role !== 'PASSENGER') return res.status(401).json({ error: 'unauthorized' });
    if (String(plan.passengerId) !== String(req.user.id)) return res.status(403).json({ error: 'PA_UNAUTHORIZED_RESULT_FROM_POLICIES' });
    const allowed = ['CONFIRMED', 'COMPLETED'];
    if (!allowed.includes(String(plan.status))) return res.status(400).json({ error: 'invalid_plan_status' });
    const pref = await mpCreateBalancePayment(req.params.planId) as any;
    if (pref && pref.disabled) return res.status(503).json({ error: 'MP_DISABLED' });
    res.json(pref);
  } catch (e) { next(e); }
});

router.post('/webhook', mpWebhookHandler);

export default router;
