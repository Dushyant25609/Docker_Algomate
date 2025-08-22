import { Social } from './social';
import { Platform } from './platform';
import { Friend } from './friend';

export interface User {
  googleId?: string; // For OAuth users
  githubToken?: string; // For OAuth users
  refreshToken?: string; // For OAuth users
  name: string;
  username: string;
  college?: string;
  country?: string;
  city?: string;
  company?: string;
  email: string;
  platforms: Platform;
  social: Social;
  friends: Friend;
  bio?: string;
}

export interface UserUpdate {
  name?: string;
  email?: string;
  platforms?: Platform;
  social?: Social;
  college?: string;
  country?: string;
  city?: string;
  company?: string;
  bio?: string;
}

export const DummyUser: User = {
  name: '',
  username: '',
  email: '',
  platforms: {
    leetcode: '',
    gfg: '',
    codeforces: '',
    codechef: '',
    codeStudio: '',
  },
  social: {
    linkedIn: '',
    gitHub: '',
    x: '',
    email: '',
  },
  friends: {
    pending: [],
    accepted: [],
  },
};
