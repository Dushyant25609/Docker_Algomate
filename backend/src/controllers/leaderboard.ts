import { Request, Response } from 'express';
import prisma from '../prisma/prisma';
import { User } from '../models/user';
import { codeProfile } from '../models/codeProfile';
import { Avatar } from '../models/avatar/avatar';

export const getLeaderboard = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Extract and type query parameters
    let sortBy = (req.query.sortBy as string) || 'questions';
    let page = parseInt(req.query.page as string, 10) || 1;
    let limit = parseInt(req.query.limit as string, 10) || 10;

    const user = req.user as User;

    // Validate `sortBy`
    const validSortFields = ['questions', 'rating', 'ranking'];
    if (!validSortFields.includes(sortBy)) {
      res.status(400).json({ error: 'Invalid sort parameter' });
      return;
    }

    const skip = (page - 1) * limit;
    const acceptedFriends = user.friends?.accepted || [];
    const usersToInclude = [user.username, ...acceptedFriends];

    if (usersToInclude.length === 0) {
      res.json({
        data: [],
        topPerformers: [], // Assuming you have a similar structure for topPerformers as well
        avatars: [], // Assuming you have a similar structure for avatars also
        pagination: {
          page,
          limit,
          totalPages: 0,
          totalRecords: 0,
        },
      });
      return;
    }

    // Query users
    const usersProfile = (await prisma.codeProfile.findMany({
      where: {
        username: { in: usersToInclude },
      },
      skip,
      take: limit,
    })) as unknown as codeProfile[];

    if (!usersProfile || usersProfile.length === 0) {
      console.log('No user profiles found.');
      res.json({
        data: [],
        topPerformers: [],
        pagination: {
          page,
          limit,
          totalPages: 0,
          totalRecords: 0,
        },
      });
      return;
    }

    // Sorting only if needed (prisma `orderBy` should already handle this)
    if (usersProfile.length > 1) {
      usersProfile.sort((a: codeProfile, b: codeProfile) => {
        if (!a.questions || !b.questions) return 0;
        let primaryComparison = 0;

        if (sortBy === 'questions') {
          primaryComparison =
            (b.questions?.total ?? 0) - (a.questions?.total ?? 0);
        } else if (sortBy === 'rating') {
          primaryComparison =
            (b.leetcode?.contest?.userContestRanking?.rating ?? 0) -
            (a.leetcode?.contest?.userContestRanking?.rating ?? 0);
        } else if (sortBy === 'ranking') {
          primaryComparison =
            (a.leetcode?.profile?.profile?.ranking ?? Infinity) -
            (b.leetcode?.profile?.profile?.ranking ?? Infinity);
        }

        // If scores are equal, use username as a secondary sort criterion for consistent ordering
        if (primaryComparison === 0) {
          return a.username.localeCompare(b.username);
        }

        return primaryComparison;
      });
    }

    // Fetch all avatars for the users
    const fetchedAvatars = await prisma.avatar.findMany({
      where: {
        username: { in: usersProfile.map((user) => user.username) },
      },
    });

    // Create a map of username to avatar for quick lookup
    const avatarMap = new Map();
    fetchedAvatars.forEach((avatar) => {
      avatarMap.set(avatar.username, avatar);
    });

    // Create ordered avatars array that matches usersProfile order
    const orderedAvatars = usersProfile.map(
      (profile) => avatarMap.get(profile.username) || null
    );

    // Total records count
    const total = await prisma.codeProfile.count({
      where: {
        username: { in: usersToInclude },
      },
    });

    // Find top performers
    // First sort by the primary criteria, then by username for consistent ordering
    const sortedByQuestions = [...usersProfile].sort((a, b) => {
      const totalA = a.questions?.total ?? 0;
      const totalB = b.questions?.total ?? 0;
      const comparison = totalB - totalA;
      return comparison === 0
        ? a.username.localeCompare(b.username)
        : comparison;
    });

    const sortedByRating = [...usersProfile].sort((a, b) => {
      const ratingA = a.leetcode?.contest?.userContestRanking?.rating ?? 0;
      const ratingB = b.leetcode?.contest?.userContestRanking?.rating ?? 0;
      const comparison = ratingB - ratingA;
      return comparison === 0
        ? a.username.localeCompare(b.username)
        : comparison;
    });

    const sortedByRanking = [...usersProfile].sort((a, b) => {
      const rankingA = a.leetcode?.profile?.profile?.ranking ?? Infinity;
      const rankingB = b.leetcode?.profile?.profile?.ranking ?? Infinity;
      const comparison = rankingA - rankingB; // Note: lower ranking is better
      return comparison === 0
        ? a.username.localeCompare(b.username)
        : comparison;
    });

    // Get the top score for each category
    const maxQuestions = sortedByQuestions[0]?.questions?.total ?? 0;
    const maxRating =
      sortedByRating[0]?.leetcode?.contest?.userContestRanking?.rating ?? 0;
    const minRanking =
      sortedByRanking[0]?.leetcode?.profile?.profile?.ranking ?? Infinity;

    // Filter to get all users with the top score
    const topPerformersByQuestions = sortedByQuestions.filter(
      (user) => (user.questions?.total ?? 0) === maxQuestions
    );

    const topPerformersByRating = sortedByRating.filter(
      (user) =>
        (user.leetcode?.contest?.userContestRanking?.rating ?? 0) === maxRating
    );

    const topPerformersByRanking = sortedByRanking.filter(
      (user) =>
        (user.leetcode?.profile?.profile?.ranking ?? Infinity) === minRanking
    );

    const getAvatar = (username: string): Avatar =>
      avatarMap.get(username) || null;

    const topPerformers: {
      type: string;
      profile: codeProfile;
      avatar: Avatar; // or replace with actual avatar type if you have it
      score: number;
    }[] = [
      ...topPerformersByQuestions.map((p) => ({
        type: 'questions',
        profile: p,
        avatar: getAvatar(p.username),
        score: p.questions?.total ?? 0,
      })),
      ...topPerformersByRating.map((p) => ({
        type: 'rating',
        profile: p,
        avatar: getAvatar(p.username),
        score: p.leetcode?.contest?.userContestRanking?.rating ?? 0,
      })),
      ...topPerformersByRanking.map((p) => ({
        type: 'ranking',
        profile: p,
        avatar: getAvatar(p.username),
        score: p.leetcode?.profile?.profile?.ranking ?? Infinity,
      })),
    ];

    res.json({
      data: usersProfile,
      avatars: orderedAvatars,
      topPerformers,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
      },
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
};
