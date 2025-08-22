import { Router } from 'express';
import authRoutes from './auth';
import protectedRoutes from './protected';
import { protect } from '../middleware/auth';
import connectRoutes from './connect';
import cronjobRoute from './cronJobs';
import publicProfileRoutes from './publicProfile';

const router = Router();
router.use('/profile', publicProfileRoutes);
router.use('/connect', connectRoutes);
router.use('/cron', cronjobRoute);
router.use('/auth', authRoutes);
router.use('/pvt', protect, protectedRoutes);
router.get('/live', (_req, res) => {
  console.log('Server is live');
  res.json({
    status: 'live',
  });
});
router.get('/', protect, (_req, res) => {
  res.send('Hello World!');
});

export default router;
