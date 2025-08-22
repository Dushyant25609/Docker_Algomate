import { z } from 'zod';

export const avatarSchema = z.object({
  accessories: z.string(),
  bodies: z.string(),
  faces: z.string(),
  hair: z.string(),
  facialHair: z.string(),
  backgrounds: z.object({}),
});

export const avatarParamsSchema = z.object({
  username: z.string().min(3).max(30),
});
