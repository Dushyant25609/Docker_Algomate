import express from 'express';
import { getUserProfile, updateProfile } from '../controllers/profile';

const router = express.Router();

router.get('/', getUserProfile);
router.post('/update/:profile', updateProfile);

export default router;
