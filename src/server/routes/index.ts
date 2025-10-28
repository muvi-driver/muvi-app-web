import { Router } from 'express';
import auth from './auth';
import plans from './plans';
import drivers from './drivers';
import payments from './payments';
import payouts from './payouts';
import admin from './admin';
import trips from './trips';
import notifications from './notifications';

const router = Router();
router.use('/auth', auth);
router.use('/plans', plans);
router.use('/drivers', drivers);
router.use('/payments', payments);
router.use('/payouts', payouts);
router.use('/admin', admin);
router.use('/trips', trips);
router.use('/notifications', notifications);

export default router;
