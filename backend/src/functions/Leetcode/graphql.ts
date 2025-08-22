import axios from 'axios';
import { Operations } from './operation';
import {
  userProfile,
  userContest,
  userBadges,
  userHeatmap,
  LeetCodeUserData,
  question,
} from '../../models/scrap/leetcode';

const LEETCODE_API_ENDPOINT = 'https://leetcode.com/graphql';

const headers = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

interface operation {
  query: string;
  operationName: string;
}

interface GraphQLResponse<T> {
  data: T;
  errors?: Array<{
    message: string;
    locations: Array<{
      line: number;
      column: number;
    }>;
    path: string[];
  }>;
}

async function executeGraphQL<T>(
  operation: operation,
  variables: Record<string, any>
): Promise<T> {
  try {
    const response = await axios.post<GraphQLResponse<T>>(
      LEETCODE_API_ENDPOINT,
      {
        query: operation.query,
        variables,
        operationName: operation.operationName,
      },
      { headers }
    );

    if (response.data.errors) {
      const errorMessage = response.data.errors[0].message;
      if (errorMessage.includes('User matching query does not exist')) {
        // Throw a specific error for user not found
        throw new Error('LeetCode user not found');
      }
      throw new Error(`GraphQL Error: ${errorMessage}`);
    }

    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`Network Error: ${error.message}`);
    }
    // Re-throw other errors, including the specific 'LeetCode user not found' error
    throw error;
  }
}

export async function getUserProfile(username: string): Promise<userProfile> {
  const data = (await executeGraphQL(Operations.userProfile, { username })) as {
    matchedUser: userProfile;
  };
  return data.matchedUser as userProfile;
}

export async function getUserContest(username: string): Promise<userContest> {
  const data = await executeGraphQL(Operations.userContest, { username });
  return data as userContest;
}

export async function getUserQuestions(username: string): Promise<question[]> {
  const data = (await executeGraphQL(Operations.userQuestion, {
    userSlug: username,
  })) as {
    userProfileUserQuestionProgressV2: { numAcceptedQuestions: question[] };
  };
  return data.userProfileUserQuestionProgressV2
    .numAcceptedQuestions as question[];
}

export async function getUserBadges(username: string): Promise<userBadges> {
  const data = (await executeGraphQL(Operations.userBadge, { username })) as {
    matchedUser: { badges: userBadges };
  };
  return data.matchedUser.badges as userBadges;
}

export async function getUserHeatmap(
  username: string,
  year?: number
): Promise<userHeatmap> {
  const data = (await executeGraphQL(Operations.userHeatmap, {
    username,
    year,
  })) as { matchedUser: { userCalendar: userHeatmap } };
  return data.matchedUser.userCalendar as userHeatmap;
}

export async function getLeetCodeUserData(
  username: string,
  year?: number
): Promise<LeetCodeUserData> {
  try {
    const [profile, contest, questions, badges, heatmap] = await Promise.all([
      getUserProfile(username),
      getUserContest(username),
      getUserQuestions(username),
      getUserBadges(username),
      getUserHeatmap(username, year),
    ]);
    contest.userContestRankingHistory =
      contest.userContestRankingHistory.filter((contest) => {
        return contest.attended == true;
      });

    return {
      profile,
      contest,
      questions,
      badges,
      heatmap,
    };
  } catch (error) {
    // Propagate the specific error message if it's the user not found error
    if (error instanceof Error && error.message === 'LeetCode user not found') {
      throw error;
    }
    // Wrap other errors
    throw new Error(
      `Failed to fetch LeetCode user data: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
