import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

// Middleware to validate request body using a given Zod schema
const validate =
  (schema: z.ZodSchema) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Ensure it returns void | Promise<void>
    try {
      await schema.parseAsync(req.body);
      return next(); // Ensure next() is properly returned
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          message: 'Validation error',
          errors: error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  };

export default validate;
