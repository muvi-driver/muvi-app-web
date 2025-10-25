import { Router } from 'express';
import { auth } from '../middleware/auth';
import { mpCreateReservationPayment, mpCreateBalancePayment, mpWebhookHandler } from '../services/mercadopago';

const router = Router();

router.post('/reservation/:planId', auth(), async (req, res, next) => {
  try {
    const pref = await mpCreateReservationPayment(req.params.planId);
    res.json(pref);
  } catch (e) { next(e); }
});

router.post('/balance/:planId', auth(), async (req, res, next) => {
  try {
    const pref = await mpCreateBalancePayment(req.params.planId);
    res.json(pref);
  } catch (e) { next(e); }
});

router.post('/webhook', mpWebhookHandler);

export default router;
