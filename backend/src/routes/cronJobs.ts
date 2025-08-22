import { Router } from 'express';
import { updateAllLeetCodeProfiles } from '../controllers/scrap/autoUpdate';

const router = Router();

// Get avatar by username
router.get('/update', updateAllLeetCodeProfiles);

export default router;
