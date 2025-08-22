import { Router } from 'express';
import { removePlatformData } from '../controllers/scrap/platform';

const router = Router();

router.post('/delete', removePlatformData);

export default router;
