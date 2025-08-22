import { User } from '../models/User'; // Adjust the path to your User model

declare global {
  namespace Express {
    interface Request {
      user?: User; // Now TypeScript recognizes `req.user`
    }
  }
}
