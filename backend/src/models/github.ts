export interface GithubProfile {
  id: string;
  username: string;
  emails: githubEmail[];
  displayName: string;
  profileUrl: string;
  bio: string | null;
  avatar_url: string;
  _json: githubJson;
}

export interface githubJson {
  repos_url: string;
  user_view_type: string;
  followers: number;
  following: number;
}

export interface githubEmail {
  value: string;
}
