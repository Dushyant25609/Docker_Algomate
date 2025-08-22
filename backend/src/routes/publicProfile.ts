import express from 'express';
import { getPublicUserProfile } from '../controllers/profile';

const router = express.Router();

router.get('/:username', getPublicUserProfile);

export default router;
