import { Router } from 'express';
import { getAvatar, createAvatar, updateAvatar } from '../controllers/avatar';

const router = Router();

// Get avatar by username
router.get('/', getAvatar);

// Create avatar for username
router.post('/', createAvatar);

// Update avatar for username
router.put('/', updateAvatar);

export default router;
