export type Repo = {
  name: string;
  description: string | null;
  url: string;
  stars: number;
  language: string | null;
  updated: string;
};

type GithubUserResponse = {
  login: string;
  public_repos: number;
  followers: number;
  avatar_url: string;
};

type GithubRepoResponse = {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  updated_at: string;
  fork: boolean;
};

function validateGithubUser(data: unknown): { user: string } {
  if (
    typeof data !== "object" ||
    data === null ||
    !("user" in data) ||
    typeof data.user !== "string" ||
    !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(data.user)
  ) {
    throw new Error("Invalid GitHub username.");
  }
  return { user: data.user };
}

export async function getGithub({ data }: { data: { user: string } }) {
  const { user: username } = validateGithubUser(data);
  const h = { Accept: "application/vnd.github+json" };
  try {
    const [u, r] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`, { headers: h }),
      fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=12`, {
        headers: h,
      }),
    ]);
    if (!u.ok || !r.ok)
      return { error: "GitHub is unavailable right now.", user: null, repos: [] as Repo[] };
    const user = (await u.json()) as GithubUserResponse;
    const repos = (await r.json()) as GithubRepoResponse[];
    return {
      error: null,
      user: {
        login: user.login as string,
        repos: user.public_repos as number,
        followers: user.followers as number,
        avatar: user.avatar_url as string,
      },
      repos: repos
        .filter((x) => !x.fork)
        .map((x): Repo => ({
          name: x.name,
          description: x.description,
          url: x.html_url,
          stars: x.stargazers_count,
          language: x.language,
          updated: x.updated_at,
        })),
    };
  } catch {
    return { error: "GitHub is unavailable right now.", user: null, repos: [] as Repo[] };
  }
}
