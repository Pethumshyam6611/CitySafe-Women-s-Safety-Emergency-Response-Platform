import { Router } from 'express';
import authRoutes from './authRoutes';
import incidentRoutes from './incidentRoutes';
import trustedContactRoutes from './trustedContactRoutes';
import aiRoutes from './aiRoutes';
import notificationRoutes from './notificationRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/incidents', incidentRoutes);
router.use('/trusted-contacts', trustedContactRoutes);
router.use('/ai', aiRoutes);
router.use('/notifications', notificationRoutes);

export default router;
