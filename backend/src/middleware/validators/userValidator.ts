import { z } from 'zod';

// Schema for updating user details
export const userUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .optional(),
  email: z.string().email('Invalid email format').optional(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .optional(),
  platforms: z.record(z.any()).optional(),
  social: z.record(z.string()).optional(),
});
