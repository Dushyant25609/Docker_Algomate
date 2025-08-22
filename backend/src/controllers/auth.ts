import passport from 'passport';
import {
  Strategy as GoogleStrategy,
  Profile as GoogleProfile,
} from 'passport-google-oauth20';
import dotenv from 'dotenv';
import prisma from '../prisma/prisma';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { console } from 'inspector';
import { githubDetails } from './github';
import { GithubProfile } from '../models/github';

dotenv.config();

// Passport session setup
passport.serializeUser((user: any, done: Function) => {
  const userId = user?.user?.id || user?.id;
  done(null, userId);
});

passport.deserializeUser(async (id: string, done: Function) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      console.log('User not found during deserialization');
      return done(new Error('User not found'), null);
    }
    done(null, user);
  } catch (error) {
    console.error('Error in deserializeUser:', error);
    done(error, null);
  }
});

// Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      callbackURL: process.env.OAUTH_CALLBACK_URL as string,
      scope: ['profile', 'email'],
    },
    async (
      _accessToken: string,
      _refreshToken: string,
      profile: GoogleProfile,
      done: Function
    ) => {
      try {
        console.log('Google OAuth callback invoked');
        const email = profile.emails?.[0]?.value;

        if (!email) {
          console.error('No email found in profile');
          return done(new Error('No email found'), null);
        }

        let user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
          const username = await generateUniqueUsername(profile.displayName);
          user = await prisma.user.create({
            data: {
              email,
              name: profile.displayName,
              username,
              platforms: {},
              social: {
                email,
                github: '',
                linkedIn: '',
                x: '',
                portfolio: '',
              },
              friends: {
                accepted: [],
                pending: [],
              },
            },
          });
        }
        console.log('User authenticated:', user);
        return done(null, { user });
      } catch (error) {
        console.error('Error in Google OAuth strategy:', error);
        return done(error, null);
      }
    }
  )
);

export let reqUser: any;

// GitHub OAuth Strategy
passport.use(
  new (GitHubStrategy as any)(
    {
      clientID: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
      callbackURL: process.env.GITHUB_CALLBACK_URL as string,
      scope: ['user'],
      passReqToCallback: true,
    },
    async (
      req: any,
      accessToken: string,
      _refreshToken: string, // Capture the refresh token
      profile: GithubProfile,
      done: Function
    ) => {
      console.log('GitHub OAuth callback invoked');
      reqUser = profile;
      try {
        const email = req?.user?.email
          ? req.user.email
          : profile.emails?.[0]?.value || profile.emails?.[0]?.value;
        if (!email) {
          console.error('No email found in profile');
          return done(new Error('No email found'), null);
        }

        let user = await prisma.user.findUnique({ where: { email } });

        if (user) {
          // Update existing user with new tokens
          githubDetails(user.username, profile, accessToken);
          user = await prisma.user.update({
            where: { email },
            data: {
              githubToken: accessToken,
            },
          });
          return done(null, { user });
        }
        if (!user) {
          githubDetails(profile.username, profile, accessToken);
          user = await prisma.user.create({
            data: {
              email,
              githubToken: accessToken,
              name: profile.username,
              username: profile.username,
              platforms: {
                leetcode: '',
                codeforces: '',
                codechef: '',
                gfg: '',
                codeStudio: '',
              },
              social: {
                email: email,
                github: profile.profileUrl,
                linkedIn: '',
                x: '',
                portfolio: '',
              },
              friends: {
                accepted: [],
                pending: [],
              },
            },
          });
        }

        return done(null, { user });
      } catch (error) {
        console.error('Error in GitHub OAuth strategy:', error);
        return done(error, null);
      }
    }
  )
);

async function generateUniqueUsername(displayName: string): Promise<string> {
  // Convert display name to lowercase and remove spaces/special characters
  const baseUsername = displayName.replace(/\s+/g, '');
  let uniqueUsername = baseUsername;

  // Try a max of 10 attempts to generate a unique username
  for (let i = 0; i < 10; i++) {
    // Append a random 3-digit number (or 4 digits if necessary)
    const randomNum = Math.floor(100 + Math.random() * 900); // Generates a number between 100-999
    uniqueUsername = `${baseUsername}${randomNum}`;

    // Check if the username exists
    const existingUser = await prisma.user.findUnique({
      where: { username: uniqueUsername },
    });

    if (!existingUser) {
      return uniqueUsername; // Return unique username if not found
    }
  }
  // If we somehow can't find a unique username, add a timestamp to force uniqueness
  return `${baseUsername}${Date.now()}`;
}
