import { Request, Response } from 'express';
import { User } from '../../models/user';
import { Platform } from '../../models/platform';
import prisma from '../../prisma/prisma';
import { Questions } from '../../models/scrap/questions';
import { codeProfile, LeetCodeUserData } from '../../models/codeProfile';

export const removeLeetcodeData = async (profile: codeProfile, user: User) => {
  const leetcodeTotal = (profile.leetcode as LeetCodeUserData).questions.reduce(
    (total, question) => total + question.count,
    0
  );
  const updatedQuestions: Questions = {
    easy:
      (profile.questions as Questions).easy -
      ((profile.leetcode as LeetCodeUserData)?.questions?.find(
        (q) => q.difficulty === 'EASY'
      )?.count || 0),
    medium:
      (profile.questions as Questions).medium -
      ((profile.leetcode as LeetCodeUserData)?.questions?.find(
        (q) => q.difficulty === 'MEDIUM'
      )?.count || 0),
    hard:
      (profile.questions as Questions).hard -
      ((profile.leetcode as LeetCodeUserData)?.questions?.find(
        (q) => q.difficulty === 'HARD'
      )?.count || 0),
    cp: (profile.questions as Questions).cp,
    total: (profile.questions as Questions).total,
    prevTotal: (profile.questions as Questions).total - leetcodeTotal,
  };

  // Calculate the new total
  updatedQuestions.total =
    updatedQuestions.easy + updatedQuestions.medium + updatedQuestions.hard;

  // Update the codeProfile with the new question counts
  await prisma.codeProfile.update({
    where: {
      username: user.username,
    },
    data: {
      questions: updatedQuestions as {},
      leetcode: {},
    },
  });
};

export const removePlatformData = async (req: Request, res: Response) => {
  const user = req.user as User;
  const platform = req.body.platform as Platform;

  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  if (!platform) {
    res.status(404).json({ message: 'Send platform data not found' });
    return;
  }

  const profile = (await prisma.codeProfile.findUnique({
    where: {
      username: user.username,
    },
  })) as {} as codeProfile;
  if (!profile) {
    res.status(404).json({ message: 'Profile not found' });
    return;
  }

  // Get the platform key to remove (e.g., 'leetcode', 'codeforces', etc.)
  const platformKey = Object.keys(platform)[0];

  // Create a copy of the user's platforms
  const updatedPlatforms = { ...user.platforms };

  // Set the specified platform to empty string
  if (platformKey) {
    (updatedPlatforms as { [key: string]: string })[platformKey] = '';
  }

  if (platform.leetcode) {
    await removeLeetcodeData(profile, user);
  }

  try {
    // Remove platform data from the database
    await prisma.user.update({
      where: {
        username: user.username,
      },
      data: {
        platforms: updatedPlatforms,
      },
    });

    await prisma.codeProfile.delete({
      where: {
        username: user.username,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Platform data removed successfully',
    });
  } catch (error) {
    console.error('Error removing platform data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove platform data',
    });
  }
};
