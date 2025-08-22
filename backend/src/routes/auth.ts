import express from 'express';
import passport from 'passport';
import { Request, Response, NextFunction } from 'express';

const router = express.Router();

// Utility function to return redirect HTML
function createRedirectHTML(url: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta http-equiv="refresh" content="0;url=${url}" />
        <title>Redirecting...</title>
      </head>
      <body>
        <p>If you are not redirected, <a href="${url}">click here</a>.</p>
      </body>
    </html>
  `;
}

// Google OAuth Login
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
  })
);

// Google OAuth Callback
router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (_req, res) => {
    res.send(createRedirectHTML(process.env.CLIENT_URL!));
  }
);

// GitHub OAuth Login
router.get(
  '/github',
  passport.authenticate('github', { scope: ['user:email'] })
);

// GitHub OAuth Callback
router.get(
  '/github/callback',
  passport.authenticate('github', { failureRedirect: '/' }),
  (_req, res) => {
    res.send(createRedirectHTML(process.env.CLIENT_URL!));
  }
);

// Logout Route
router.get('/logout', (req: Request, res: Response, _next: NextFunction) => {
  req.logout((err) => {
    if (err) {
      res.status(500).json({ message: 'Logout failed' });
      return;
    }

    res.clearCookie('lbp_session', {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
    });

    req.session.destroy((err) => {
      if (err) {
        res.status(500).json({ message: 'Could not destroy session' });
        return;
      }
      res.redirect(process.env.CLIENT_URL!);
    });
  });
});

export default router;
