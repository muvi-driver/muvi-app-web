import { Router } from 'express';
import auth from './auth';
import plans from './plans';
import drivers from './drivers';
import payments from './payments';
import payouts from './payouts';
import admin from './admin';

const router = Router();
router.use('/auth', auth);
router.use('/plans', plans);
router.use('/drivers', drivers);
router.use('/payments', payments);
router.use('/payouts', payouts);
router.use('/admin', admin);

export default router;
