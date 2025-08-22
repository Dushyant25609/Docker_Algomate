import { Router } from 'express';
import userRoutes from './user';
import friendRoutes from './friend';
import avatarRoutes from './avatar';
import leetcodeRoutes from './leetcode';
import leaderboardRoutes from './leaderboard';
import profileRoutes from './profile';
import platformRoutes from './platform';

const router = Router();

// Define your routes here
router.use('/user', userRoutes);
router.use('/friend', friendRoutes);
router.use('/account', platformRoutes);
router.use('/avatar', avatarRoutes);
router.use('/profile/', leetcodeRoutes);
router.use('/profile', profileRoutes);
router.use('/leaderboard', leaderboardRoutes);

export default router;
