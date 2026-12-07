import type { GithubFetch } from 'brutal-graph/analyze';

export function githubClient(signal: AbortSignal): GithubFetch {
  return (url) => fetch(url, { signal });
}
