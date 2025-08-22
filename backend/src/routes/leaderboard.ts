import { Router } from 'express';
import { getLeaderboard } from '../controllers/leaderboard';
const router = Router();

// GET /api/leaderboard - Get sorted and paginated leaderboard data
// Query params:
//  - sortBy: 'questions' | 'rating' | 'ranking' (default: 'questions')
//  - page: number (default: 1)
//  - limit: number (default: 10)
router.get('/', getLeaderboard);

export default router;
