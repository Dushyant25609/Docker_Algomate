import { Request, Response } from 'express';
import prisma from '../../prisma/prisma';
import { getLeetCodeUserData } from '../../functions/Leetcode/graphql';
import { processLeetCodeQuestions } from './leetcode';
import { Platform } from '../../models/platform';

// Function to update a single user's LeetCode profile
async function updateUserLeetCodeProfile(username: string) {
  try {
    // Get user data
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user || !user.platforms) {
      console.log(`No platforms data found for user: ${username}`);
      return;
    }

    const leetcodeUsername = (user.platforms as Platform).leetcode;
    if (!leetcodeUsername) {
      console.log(`No LeetCode username found for user: ${username}`);
      return;
    }

    // Fetch fresh LeetCode data
    const leetcodeData = await getLeetCodeUserData(leetcodeUsername);
    if (!leetcodeData?.profile?.profile) {
      console.log(`Unable to fetch LeetCode data for user: ${username}`);
      return;
    }

    // Process question data
    const questionData = processLeetCodeQuestions(leetcodeData.questions);

    // Update CodeProfile
    await prisma.codeProfile.upsert({
      where: { username },
      update: {
        questions: {
          easy: questionData.easy,
          medium: questionData.medium,
          hard: questionData.hard,
          cp: questionData.cp,
          total: questionData.total,
          prevTotal: questionData.total,
          updatedAt: new Date(),
        },
        leetcode: leetcodeData as {},
      },
      create: {
        username,
        questions: {
          easy: questionData.easy,
          medium: questionData.medium,
          hard: questionData.hard,
          cp: questionData.cp,
          total: questionData.total,
          prevTotal: questionData.total,
          updatedAt: new Date(),
        },
        leetcode: leetcodeData as {},
      },
    });

    console.log(`Successfully updated LeetCode profile for user: ${username}`);
  } catch (error) {
    console.error(
      `Error updating LeetCode profile for user ${username}:`,
      error
    );
  }
}

// API endpoint to trigger manual update for all users
export const updateAllLeetCodeProfiles = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    // Get all users
    const users = await prisma.user.findMany({
      select: { username: true },
    });

    // Update each user's profile
    const updatePromises = users.map((user: { username: string }) =>
      updateUserLeetCodeProfile(user.username)
    );
    await Promise.all(updatePromises);

    res.status(200).json({
      message: 'All LeetCode profiles update completed',
    });
    return;
  } catch (error) {
    console.error('Error updating all LeetCode profiles:', error);
    res.status(500).json({
      message: 'Error updating LeetCode profiles',
    });
    return;
  }
};
