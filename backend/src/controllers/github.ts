import axios from 'axios';
import { GithubProfile } from '../models/github';
import prisma from '../prisma/prisma';
import { GitHubRepo } from '../models/repos';
import dotenv from 'dotenv';

dotenv.config();

export const githubDetails = async (
  username: string,
  githubProfile: GithubProfile,
  token: string
) => {
  const repo = await getGithubRepos(githubProfile._json.repos_url, token);

  await prisma.github.upsert({
    where: {
      username: username,
    },
    update: {
      username: username,
      name: githubProfile.displayName,
      profileUrl: githubProfile.profileUrl,
      bio: githubProfile.bio,
      viewType: githubProfile._json.user_view_type == 'public' ? true : false,
      followers: Number(githubProfile._json.followers),
      following: Number(githubProfile._json.following),
      avatar_url: githubProfile.avatar_url,
      repoUrl: githubProfile._json.repos_url,
      repos: repo ? JSON.parse(JSON.stringify(repo)) : [],
    },
    create: {
      username: username,
      name: githubProfile.displayName,
      profileUrl: githubProfile.profileUrl,
      bio: githubProfile.bio,
      viewType: githubProfile._json.user_view_type == 'public' ? true : false,
      repoUrl: githubProfile._json.repos_url,
      followers: Number(githubProfile._json.followers),
      following: Number(githubProfile._json.following),
      avatar_url: githubProfile.avatar_url,
      repos: repo ? JSON.parse(JSON.stringify(repo)) : [],
    },
  });
};

export const getGithubRepos = async (repos_url: string, token: string) => {
  const response = await axios.get(repos_url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // Map the response data to match GitHubRepo interface
  const mappedRepos = response.data.map((repo: any) => ({
    id: repo.id,
    name: repo.name,
    full_name: repo.full_name,
    private: repo.private,
    html_url: repo.html_url,
    description: repo.description,
    fork: repo.fork,
    forks_count: repo.forks_count,
    stargazers_count: repo.stargazers_count,
    watchers_count: repo.watchers_count,
    language: repo.language,
    deployments_url: repo.deployments_url,
    git_url: repo.git_url,
    ssh_url: repo.ssh_url,
    clone_url: repo.clone_url,
  }));

  return mappedRepos as GitHubRepo[];
};

export const updateGitHubRepositories = async (
  username: string,
  accessToken: string
) => {
  try {
    // Get user info with the new token
    const userResponse = await axios.get('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    console.log('userResponse', userResponse.data);
    if (userResponse.status !== 200) {
      window.location.href =
        'https://algomate-2vxa.onrender.com/api/v1/auth/github';
      return;
    }

    const githubUser = userResponse.data;
    console.log('githubUser', githubUser);

    // Find the user in our database
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Update the user's GitHub token
    await prisma.user.update({
      where: { username },
      data: { githubToken: accessToken },
    });

    // Fetch and update repositories
    const repos = await getGithubRepos(githubUser.repos_url, accessToken);
    const userGithub = await prisma.github.findUnique({
      where: { username },
    });
    console.log('githubUser', githubUser);

    // Update GitHub data in database
    await prisma.github.update({
      where: { username },
      data: {
        name: githubUser.name,
        profileUrl: githubUser.html_url,
        bio: githubUser.bio,
        // viewType: githubUser._json.user_view_type == 'public' ? true : false, // Removed: _json doesn't exist here, user_view_type is not standard
        followers: Number(githubUser.followers), // Access directly
        following: Number(githubUser.following), // Access directly
        avatar_url: githubUser.avatar_url,
        repoUrl: githubUser.repos_url, // Access directly
        repos: repos
          ? JSON.parse(JSON.stringify(repos))
          : userGithub?.repos || [],
      },
    });
    const updatedGithub = await prisma.github.findUnique({
      where: { username },
    });
    return { ...updatedGithub };
  } catch (error) {
    console.error('Error refreshing GitHub token:', error);
    throw error;
  }
};
