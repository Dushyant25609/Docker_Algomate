import {
  userProfile,
  userContest,
  userBadges,
  userHeatmap,
  question,
} from './scrap/leetcode';
import { Questions } from './scrap/questions';

export interface codeProfile {
  username: string;
  questions?: Questions;
  leetcode?: LeetCodeUserData;
}

export interface LeetCodeUserData {
  profile: userProfile;
  contest: userContest;
  questions: question[];
  badges: userBadges;
  heatmap: userHeatmap;
}
