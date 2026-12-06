import type { GithubLoadError } from '#src/features/github-source/GithubSourceTypes.ts';

export function networkError(url: string): GithubLoadError {
  return { code: 'network', message: `Impossible de joindre GitHub (${url}).` };
}
