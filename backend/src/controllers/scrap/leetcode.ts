import { Request, Response } from 'express';
import { getLeetCodeUserData } from '../../functions/Leetcode/graphql';
import prisma from '../../prisma/prisma';
import { generateRandomWord } from '../../utils/stringUtils';
import { DummyUser, User } from '../../models/user';
import { question } from '../../models/scrap/leetcode';
import {
  VerificationRequest,
  VerificationData,
} from '../../models/scrap/leetcode';
import { Questions } from '../../models/scrap/questions';
import { Platform } from '../../models/platform';
import { codeProfile } from '../../models/codeProfile';

export const processLeetCodeQuestions = (questions?: question[]): Questions => {
  const data = { easy: 0, medium: 0, hard: 0, total: 0, cp: 0, prevTotal: 0 }; // Remove cp:0

  questions?.forEach(({ difficulty, count }) => {
    switch (difficulty) {
      case 'EASY':
        data.easy = count;
        break;
      case 'MEDIUM':
        data.medium = count;
        break;
      case 'HARD':
        data.hard = count;
        break;
    }
  });

  data.total = data.easy + data.medium + data.hard;
  return data;
};
// Store verification codes in memory (consider using Redis in production)
const verificationStore = new Map<string, VerificationData>();

// Generate a verification code for a LeetCode user
export const generateVerification = async (req: Request, res: Response) => {
  try {
    const { leetcodeUsername } = req.body as VerificationRequest;
    const user = req.user as User;

    if (!leetcodeUsername) {
      return res.status(400).json({ message: 'LeetCode username is required' });
    }

    const profile = await prisma.codeProfile.findUnique({
      where: { username: user.username },
    });

    if (profile && profile.leetcode) {
      return res.status(400).json({
        message: 'You already have a LeetCode profile connected',
      });
    }

    // Generate a random 6-letter word
    const verificationCode = generateRandomWord(6);

    // Store the verification code with timestamp
    verificationStore.set(leetcodeUsername, {
      verificationCode,
      timestamp: Date.now(),
    });

    return res.status(200).json({
      message: 'Verification code generated successfully',
      verificationCode,
      instructions:
        "Please add this code to your LeetCode profile's About Me section",
    });
  } catch (error) {
    console.error('Error generating verification:', error);
    return res
      .status(500)
      .json({ message: 'Error generating verification code' });
  }
};

// Verify and save LeetCode user profile
export const verifyAndSaveLeetCode = async (req: Request, res: Response) => {
  try {
    const { leetcodeUsername } = req.body as VerificationRequest;
    const user = req.user as User;

    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!leetcodeUsername) {
      return res.status(400).json({ message: 'LeetCode username is required' });
    }

    // Check if user already has a LeetCode profile connected
    const profile = (await prisma.codeProfile.findUnique({
      where: { username: user.username },
    })) as unknown as codeProfile;

    if (profile && profile.leetcode) {
      return res.status(400).json({
        message: 'You already have a LeetCode profile connected',
      });
    }

    // Get stored verification data
    const verificationData = verificationStore.get(leetcodeUsername);

    if (!verificationData) {
      return res.status(400).json({
        message: 'No verification code found. Please generate a new one',
      });
    }

    // Check if verification code has expired (30 minutes)
    if (Date.now() - verificationData.timestamp > 3 * 60 * 1000) {
      verificationStore.delete(leetcodeUsername);
      return res.status(400).json({
        message: 'Verification code has expired. Please generate a new one',
      });
    }

    // Fetch LeetCode profile data
    const leetcodeData = await getLeetCodeUserData(leetcodeUsername);

    // Check if profile data exists and has required structure
    if (!leetcodeData?.profile?.profile) {
      return res.status(400).json({
        message: 'Unable to fetch LeetCode profile data',
      });
    }

    // Process question data from API response
    const questionData = processLeetCodeQuestions(leetcodeData.questions);

    const aboutMe = leetcodeData.profile.profile.aboutMe || '';
    if (!aboutMe.includes(verificationData.verificationCode)) {
      return res.status(400).json({
        message: 'Verification code not found in LeetCode profile',
      });
    }

    await prisma.user.update({
      where: { username: user.username },
      data: {
        platforms: {
          leetcode: leetcodeUsername,
        },
      },
    });

    // Update user's platforms in database
    await prisma.codeProfile.upsert({
      where: { username: user.username },
      update: {
        questions: {
          easy: questionData.easy,
          medium: questionData.medium,
          hard: questionData.hard,
          cp: questionData.cp,
          total: questionData.total,
          updatedAt: new Date(),
        },
        leetcode: {
          profile: {
            username: leetcodeData.profile.username,
            profile: {
              ranking: leetcodeData.profile.profile.ranking,
              realName: leetcodeData.profile.profile.realName || '',
              aboutMe: leetcodeData.profile.profile.aboutMe || '',
            },
          },
          contest: {
            userContestRanking: {
              attendedContestsCount:
                leetcodeData.contest?.userContestRanking
                  ?.attendedContestsCount || 0,
              globalRanking:
                leetcodeData.contest?.userContestRanking?.globalRanking || 0,
              rating: leetcodeData.contest?.userContestRanking?.rating || 0,
              topPercentage:
                leetcodeData.contest?.userContestRanking?.topPercentage || 0,
              totalParticipants:
                leetcodeData.contest?.userContestRanking?.totalParticipants ||
                0,
              badge: leetcodeData.contest?.userContestRanking?.badge || null,
            },
            userContestRankingHistory:
              leetcodeData.contest?.userContestRankingHistory || [],
          },
          questions: leetcodeData.questions,
          badges: leetcodeData.badges || [],
          heatmap: {
            activeYears: leetcodeData.heatmap.activeYears || [],
            streak: leetcodeData.heatmap.streak || 0,
            totalActiveDays: leetcodeData.heatmap.totalActiveDays || 0,
            submissionCalendar: leetcodeData.heatmap.submissionCalendar || '',
          },
        } as {},
      },
      create: {
        username: user.username,
        questions: {
          easy: questionData.easy,
          medium: questionData.medium,
          hard: questionData.hard,
          cp: questionData.cp,
          total: questionData.total,
          prevTotal: questionData.total,
          updatedAt: new Date(),
        },
        leetcode: {
          profile: {
            username: leetcodeData.profile.username,
            profile: {
              ranking: leetcodeData.profile.profile.ranking,
              realName: leetcodeData.profile.profile.realName || '',
              aboutMe: leetcodeData.profile.profile.aboutMe || '',
            },
          },
          contest: {
            userContestRanking: {
              attendedContestsCount:
                leetcodeData.contest.userContestRanking.attendedContestsCount ||
                0,
              globalRanking:
                leetcodeData.contest.userContestRanking.globalRanking || 0,
              rating: leetcodeData.contest.userContestRanking.rating || 0,
              topPercentage:
                leetcodeData.contest.userContestRanking.topPercentage || 0,
              totalParticipants:
                leetcodeData.contest.userContestRanking.totalParticipants || 0,
              badge: leetcodeData.contest.userContestRanking.badge || null,
            },
            userContestRankingHistory:
              leetcodeData.contest.userContestRankingHistory || [],
          },
          questions: leetcodeData.questions,
          badges: leetcodeData.badges || [],
          heatmap: {
            activeYears: leetcodeData.heatmap.activeYears || [],
            streak: leetcodeData.heatmap.streak || 0,
            totalActiveDays: leetcodeData.heatmap.totalActiveDays || 0,
            submissionCalendar: leetcodeData.heatmap.submissionCalendar || '',
          },
        } as {},
      },
    });

    // Clean up verification data
    verificationStore.delete(leetcodeUsername);

    return res.status(200).json({
      message: 'LeetCode profile verified and saved successfully',
      leetcodeData,
    });
  } catch (error) {
    console.error('Error verifying LeetCode profile:', error);
    // Check for the specific user not found error
    if (error instanceof Error && error.message === 'LeetCode user not found') {
      return res.status(400).json({
        message: 'LeetCode user not found. Please check the username.',
      });
    }
    // Handle other errors
    return res
      .status(500)
      .json({ message: 'Error verifying LeetCode profile' });
  }
};

// Update LeetCode profile data
export const updateLeetCodeProfile = async (user: User) => {
  try {
    if (!user) {
      // res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    // Check if user has a LeetCode profile connected
    const existingProfile = (await prisma.codeProfile.findUnique({
      where: { username: user.username },
    })) as unknown as codeProfile;

    if (!existingProfile || !existingProfile.leetcode) {
      // res.status(404).json({
      //   message:
      //     'No LeetCode profile found. Please connect your LeetCode profile first',
      // });
      return;
    }

    // Get the leetcode username from the existing profile
    const leetcodeUsername = user.platforms.leetcode;

    if (!leetcodeUsername) {
      // res.status(400).json({
      //   message: 'Invalid LeetCode profile data',
      // });
      return;
    }

    // Fetch fresh LeetCode profile data
    const updatedLeetcodeData = await getLeetCodeUserData(leetcodeUsername);

    if (!updatedLeetcodeData?.profile?.profile) {
      // res.status(400).json({
      //   message: 'Unable to fetch LeetCode profile data',
      // });
      return;
    }

    // Process question data from API response
    const questionData = processLeetCodeQuestions(
      updatedLeetcodeData.questions
    );

    await prisma.codeProfile.update({
      where: { username: user.username },
      data: {
        questions: {
          easy: questionData.easy,
          medium: questionData.medium,
          hard: questionData.hard,
          cp: questionData.cp,
          total: questionData.total,
          updatedAt: new Date(),
        },
        leetcode: {
          profile: {
            username: updatedLeetcodeData.profile.username,
            profile: {
              ranking: updatedLeetcodeData.profile.profile.ranking,
              realName: updatedLeetcodeData.profile.profile.realName,
              aboutMe: updatedLeetcodeData.profile.profile.aboutMe,
            },
          },
          contest: {
            userContestRanking: {
              attendedContestsCount:
                updatedLeetcodeData.contest?.userContestRanking
                  ?.attendedContestsCount || 0,
              globalRanking:
                updatedLeetcodeData.contest?.userContestRanking
                  ?.globalRanking || 0,
              rating:
                updatedLeetcodeData.contest?.userContestRanking?.rating || 0,
              topPercentage:
                updatedLeetcodeData.contest?.userContestRanking
                  ?.topPercentage || 0,
              totalParticipants:
                updatedLeetcodeData.contest?.userContestRanking
                  ?.totalParticipants || 0,
              badge:
                updatedLeetcodeData.contest?.userContestRanking?.badge || null,
            },
            userContestRankingHistory:
              updatedLeetcodeData.contest?.userContestRankingHistory || [],
          },
          questions: updatedLeetcodeData.questions,
          badges: updatedLeetcodeData.badges,
          heatmap: {
            activeYears: updatedLeetcodeData.heatmap.activeYears,
            streak: updatedLeetcodeData.heatmap.streak,
            totalActiveDays: updatedLeetcodeData.heatmap.totalActiveDays,
            submissionCalendar: updatedLeetcodeData.heatmap.submissionCalendar,
          },
        } as {},
      },
    });

    return {
      questions: {
        easy: questionData.easy,
        medium: questionData.medium,
        hard: questionData.hard,
        cp: questionData.cp,
        total: questionData.total,
        updatedAt: new Date(),
      },
      leetcode: {
        username: updatedLeetcodeData.profile.username,
        profile: {
          ranking: updatedLeetcodeData.profile.profile.ranking,
          realName: updatedLeetcodeData.profile.profile.realName,
          aboutMe: updatedLeetcodeData.profile.profile.aboutMe,
        },

        contest: {
          userContestRanking: {
            attendedContestsCount:
              updatedLeetcodeData.contest?.userContestRanking
                ?.attendedContestsCount || 0,
            globalRanking:
              updatedLeetcodeData.contest?.userContestRanking?.globalRanking ||
              0,
            rating:
              updatedLeetcodeData.contest?.userContestRanking?.rating || 0,
            topPercentage:
              updatedLeetcodeData.contest?.userContestRanking?.topPercentage ||
              0,
            totalParticipants:
              updatedLeetcodeData.contest?.userContestRanking
                ?.totalParticipants || 0,
            badge:
              updatedLeetcodeData.contest?.userContestRanking?.badge || null,
          },
          userContestRankingHistory:
            updatedLeetcodeData.contest?.userContestRankingHistory || [],
        },
        questions: updatedLeetcodeData.questions,
        badges: updatedLeetcodeData.badges,
        heatmap: {
          activeYears: updatedLeetcodeData.heatmap.activeYears,
          streak: updatedLeetcodeData.heatmap.streak,
          totalActiveDays: updatedLeetcodeData.heatmap.totalActiveDays,
          submissionCalendar: updatedLeetcodeData.heatmap.submissionCalendar,
        },
      },
    } as {};
  } catch (error) {
    console.error('Error updating LeetCode profile:', error);
    // res.status(500).json({
    //   message: 'Error updating LeetCode profile',
    // });
    return {};
  }
};

// Update LeetCode profiles for all accepted friends
export const updateFriendsLeetCodeProfiles = async (
  req: Request,
  res: Response
) => {
  try {
    const user = req.user as User;

    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const acceptedFriends = user.friends.accepted;

    if (!acceptedFriends || acceptedFriends.length === 0) {
      return res.status(200).json({
        message: 'No accepted friends found',
      });
    }

    const updatedProfiles = [];
    const errors = [];

    // Update each friend's LeetCode profile
    for (const friendUsername of acceptedFriends) {
      try {
        const friend =
          (await prisma.user.findUnique({
            where: { username: friendUsername },
          })) || DummyUser;

        if (!friend || !friend.platforms) {
          continue; // Skip if friend doesn't have LeetCode connected
        }

        const leetcodeUsername = (friend.platforms as Platform).leetcode;
        if (!leetcodeUsername) {
          continue; // Skip if friend doesn't have LeetCode username
        }
        const leetcodeData = await getLeetCodeUserData(leetcodeUsername);
        const questionData = processLeetCodeQuestions(leetcodeData.questions);

        await prisma.codeProfile.upsert({
          where: { username: friendUsername },
          update: {
            questions: {
              easy: questionData.easy,
              medium: questionData.medium,
              hard: questionData.hard,
              cp: questionData.cp,
              total: questionData.total,
              updatedAt: new Date(),
            },
            leetcode: {
              profile: {
                username: leetcodeData.profile.username,
                profile: {
                  ranking: leetcodeData.profile.profile.ranking || '',
                  realName: leetcodeData.profile.profile.realName || '',
                  aboutMe: leetcodeData.profile.profile.aboutMe || '',
                },
              },
              contest: {
                userContestRanking: {
                  attendedContestsCount:
                    leetcodeData.contest?.userContestRanking
                      ?.attendedContestsCount || 0,
                  globalRanking:
                    leetcodeData.contest?.userContestRanking?.globalRanking ||
                    0,
                  rating: leetcodeData.contest?.userContestRanking?.rating || 0,
                  topPercentage:
                    leetcodeData.contest?.userContestRanking?.topPercentage ||
                    0,
                  totalParticipants:
                    leetcodeData.contest?.userContestRanking
                      ?.totalParticipants || 0,
                  badge:
                    leetcodeData.contest?.userContestRanking?.badge || null,
                },
                userContestRankingHistory:
                  leetcodeData.contest?.userContestRankingHistory || [],
              },
              questions: leetcodeData.questions,

              badges: leetcodeData.badges,
              heatmap: {
                activeYears: leetcodeData.heatmap.activeYears || 0,
                streak: leetcodeData.heatmap.streak || 0,
                totalActiveDays: leetcodeData.heatmap.totalActiveDays || 0,
                submissionCalendar:
                  leetcodeData.heatmap.submissionCalendar || '',
              },
            } as {},
          },
          create: {
            username: friendUsername,
            questions: {
              easy: questionData.easy,
              medium: questionData.medium,
              hard: questionData.hard,
              cp: questionData.cp,
              total: questionData.total,
              prevTotal: questionData.total,
              updatedAt: new Date(),
            },
            leetcode: {
              profile: {
                username: leetcodeData.profile.username,
                profile: {
                  ranking: leetcodeData.profile.profile.ranking,
                  realName: leetcodeData.profile.profile.realName || '',
                  aboutMe: leetcodeData.profile.profile.aboutMe || '',
                },
              },
              contest: {
                userContestRanking: {
                  attendedContestsCount:
                    leetcodeData.contest?.userContestRanking
                      ?.attendedContestsCount || 0,
                  globalRanking:
                    leetcodeData.contest?.userContestRanking?.globalRanking ||
                    0,
                  rating: leetcodeData.contest?.userContestRanking?.rating || 0,
                  topPercentage:
                    leetcodeData.contest?.userContestRanking?.topPercentage ||
                    0,
                  totalParticipants:
                    leetcodeData.contest?.userContestRanking
                      ?.totalParticipants || 0,
                  badge:
                    leetcodeData.contest?.userContestRanking?.badge || null,
                },
                userContestRankingHistory:
                  leetcodeData.contest?.userContestRankingHistory || [],
              },
              questions: leetcodeData.questions,
              badges: leetcodeData.badges,
              heatmap: {
                activeYears: leetcodeData.heatmap.activeYears || [],
                streak: leetcodeData.heatmap.streak || 0,
                totalActiveDays: leetcodeData.heatmap.totalActiveDays || 0,
                submissionCalendar:
                  leetcodeData.heatmap.submissionCalendar || '',
              },
            } as {},
          },
        });

        updatedProfiles.push(friendUsername);
      } catch (error) {
        errors.push({
          username: friendUsername,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return res.status(200).json({
      message: "Friends's LeetCode profiles update completed",
      updated: updatedProfiles,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error("Error updating friends's LeetCode profiles:", error);
    return res.status(500).json({
      message: "Error updating friends's LeetCode profiles",
    });
  }
};
