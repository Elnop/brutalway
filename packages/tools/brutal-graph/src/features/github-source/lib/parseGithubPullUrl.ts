import type { GithubPullRef } from '#src/features/github-source/GithubSourceTypes.ts';

const NAME = '([A-Za-z0-9_.-]+)';
const PULL_PATTERN = new RegExp(
  `^(?:https?://)?(?:www\\.)?github\\.com/${NAME}/${NAME}/pull/(\\d+)(?:/.*)?$`,
  'iu',
);

export function parseGithubPullUrl(input: string): GithubPullRef | null {
  const match = PULL_PATTERN.exec(input.trim().replace(/[?#].*$/u, ''));
  const [, owner, repo, number] = match ?? [];
  if (owner === undefined || repo === undefined || number === undefined) {
    return null;
  }
  return { owner, repo: repo.replace(/\.git$/u, ''), number: Number(number) };
}
