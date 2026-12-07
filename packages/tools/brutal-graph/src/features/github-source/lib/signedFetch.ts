import type { GithubFetch } from '#src/features/github-source/GithubSourceTypes.ts';

export function signedFetch(fetcher: GithubFetch, signal: AbortSignal | undefined): GithubFetch {
  if (signal === undefined) {
    return fetcher;
  }
  return function signed(url) {
    return fetcher(url, { signal });
  };
}
