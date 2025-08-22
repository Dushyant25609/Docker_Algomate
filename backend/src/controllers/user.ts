import { Request, Response } from 'express';
import { User, UserUpdate } from '../models/user';
import prisma from '../prisma/prisma';
import { Social } from '../models/social';

// GetUser
export const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = req.user as User;
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
    return;
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving user', error });
    return;
  }
};
export const updateUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userUpdates = req.body as UserUpdate; // Corrected variable name to camelCase
    const user = req.user as User;

    if (!user) {
      res.status(400).json({ message: 'User not found' }); // Corrected capitalization
      return;
    }

    const updates: Partial<UserUpdate> = { ...userUpdates }; // Moved this line after the user check

    await prisma.user.update({
      where: { username: user.username },
      data: {
        name: updates.name || user.name,
        email: updates.email || user.email,
        social: {
          email: updates.social?.email || user.social.email || '',
          gitHub: updates.social?.gitHub || user.social.gitHub || '',
          linkedIn: updates.social?.linkedIn || user.social.linkedIn || '',
          x: updates.social?.x || user.social.x || '',
        } as Social as {},
        country: updates.country || user.country || '',
        college: updates.college,
        company: updates.company,
        city: updates.city || user.city || '',
        bio: updates.bio,
      },
    });
    res.json({ message: 'Updated successfully' }); // Corrected spelling
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error });
  }
};

export const searchUsers = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const searchQuery = req.query.search as string;

    if (!searchQuery || searchQuery.trim().length === 0) {
      res.status(400).json({ message: 'Search query is required' });
      return;
    }

    const [user, avatar] = await Promise.all([
      prisma.user.findMany({
        where: {
          username: {
            startsWith: searchQuery,
            mode: 'insensitive',
          },
        },
        select: {
          username: true,
          name: true,
        },
        take: 5,
        orderBy: {
          username: 'asc',
        },
      }),
      prisma.avatar.findMany({
        where: {
          username: {
            startsWith: searchQuery,
            mode: 'insensitive',
          },
        },
        take: 5,
        orderBy: {
          username: 'asc',
        },
      }),
    ]);

    res.status(200).json({ user, avatar });
  } catch (error) {
    console.error('Error searching users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
