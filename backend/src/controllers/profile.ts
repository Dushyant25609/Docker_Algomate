import { Request, Response } from 'express';
import prisma from '../prisma/prisma';
import { User } from '../models/user';
import { updateLeetCodeProfile } from './scrap/leetcode';
import { updateGitHubRepositories } from './github';
import { Questions } from '../models/scrap/questions';
import { LeetCodeUserData } from '../models/codeProfile';

export const getUserProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = req.user as User;

    const [githubData, codeData] = await Promise.all([
      prisma.github.findUnique({
        where: { username: user.username },
      }),
      prisma.codeProfile.findUnique({
        where: { username: user.username },
      }),
    ]);

    if (!githubData && !codeData) {
      res.status(404).json({ message: 'No profile data found' });
      return;
    }

    res.status(200).json({
      github: githubData || {},
      code: codeData || {},
    });
    return;
  } catch (error) {
    console.error('Error fetching combined profile:', error);
    res.status(500).json({ message: 'Error retrieving profile data' });
    return;
  }
};

export const getPublicUserProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const username = req.params.username as string;

    const [githubData, codeData, user, avatar] = await Promise.all([
      prisma.github.findUnique({
        where: { username: username },
      }),
      prisma.codeProfile.findUnique({
        where: { username: username },
      }),
      prisma.user.findUnique({
        where: { username: username },
        select: {
          name: true,
          username: true,
          email: true,
          social: true,
          platforms: true,
          college: true,
          company: true,
          country: true,
          bio: true,
          city: true,
        },
      }),
      prisma.avatar.findUnique({
        where: { username: username },
      }),
    ]);

    if (!githubData && !codeData) {
      res.status(404).json({ message: 'No profile data found' });
      return;
    }

    res.status(200).json({
      user: user,
      avatar: avatar,
      github: githubData || {},
      code: codeData || {},
    });
    return;
  } catch (error) {
    console.error('Error fetching combined profile:', error);
    res.status(500).json({ message: 'Error retrieving profile data' });
    return;
  }
};

export const updateProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const username = req.params.profile as string;
    if (!username) {
      res.status(404).json({ message: 'username not present' });
      return;
    }
    const user = (await prisma.user.findUnique({
      where: { username },
    })) as unknown as User;
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    const codeProfile = await prisma.codeProfile.findUnique({
      where: { username },
    });
    let leetcode = null;
    let github = null;
    if (codeProfile) {
      leetcode = (await updateLeetCodeProfile(user)) as {
        questions: Questions;
        leetcode: LeetCodeUserData;
      };
    }
    const githubProfile = await prisma.github.findUnique({
      where: { username: user.username },
    });
    if (githubProfile && user.githubToken) {
      github = await updateGitHubRepositories(user.username, user.githubToken);
    }
    res.status(200).json({
      message: 'Profile updated',
      questions: leetcode?.questions,
      leetcode: leetcode?.leetcode,
      github: { ...github },
    });
  } catch (error) {
    console.error('Error fetching combined profile:', error);
    res.status(500).json({ message: 'Error retrieving profile data' });
    return;
  }
};
