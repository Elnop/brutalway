import type { GithubLoadError } from 'brutal-graph/analyze';

const MESSAGES: Record<GithubLoadError['code'], string> = {
  'not-found': 'Repository not found. Check the URL, and that the repository is public.',
  'rate-limited': 'GitHub rate limit reached, try again later.',
  truncated: 'This repository is too large to analyze in the browser.',
  'too-many-files': 'This repository has too many files to analyze in the browser.',
  network: 'Could not reach GitHub. Check your connection and try again.',
};

export function githubErrorMessage(error: GithubLoadError): string {
  return MESSAGES[error.code];
}
