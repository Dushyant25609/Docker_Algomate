import { Request, Response, NextFunction } from 'express';

export const protect = (req: Request, res: Response, next: NextFunction) => {
  req.user ? next() : res.status(401).json({ message: 'Not authorized' });
};
