import express from 'express';
import passport from 'passport';
import { protect } from '../middleware/auth';

const router = express.Router();

// Route to initiate GitHub connection for logged-in users
router.get(
  '/github',
  protect,
  passport.authenticate('github', {
    scope: ['user:email'],
  })
);

// GitHub OAuth callback for connection
router.get(
  '/github/callback',
  protect,
  passport.authenticate('github', { failureRedirect: process.env.CLIENT_URL! }),
  (_req: any, res) => {
    // Successful connection
    res.redirect(`${process.env.CLIENT_URL}`);
  }
);

export default router;
