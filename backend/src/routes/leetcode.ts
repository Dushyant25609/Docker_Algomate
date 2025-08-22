import express, { Request, Response, NextFunction } from 'express';
import {
  generateVerification,
  verifyAndSaveLeetCode,
  updateFriendsLeetCodeProfiles,
} from '../controllers/scrap/leetcode';

const router = express.Router();

// Helper function to handle async route handlers
const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

// Generate verification code for LeetCode profile
router.post('/verify/generate', asyncHandler(generateVerification));

// Verify and save LeetCode profile
router.post('/verify/save', asyncHandler(verifyAndSaveLeetCode));

// Update LeetCode profile

/// Update LeetCode profile of all friends
router.post('/update/friends', asyncHandler(updateFriendsLeetCodeProfiles));

export default router;
