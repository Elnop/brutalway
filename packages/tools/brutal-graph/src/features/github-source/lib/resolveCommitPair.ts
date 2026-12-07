import { GITHUB_API_ORIGIN } from '#src/features/github-source/GithubSourceConfig.ts';
import type {
  CommitPair,
  Fetched,
  GithubComparisonTarget,
  GithubFetch,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { commitsPair } from '#src/features/github-source/lib/commitsPair.ts';
import { encodedRepo } from '#src/features/github-source/lib/encodedPath.ts';
import { parentPair } from '#src/features/github-source/lib/parentPair.ts';
import { pullPair } from '#src/features/github-source/lib/pullPair.ts';

export function resolveCommitPair(
  target: GithubComparisonTarget,
  fetcher: GithubFetch,
): Promise<Fetched<CommitPair>> {
  const repository = { owner: target.owner, repo: target.repo, ref: null, subdir: null };
  const root = `${GITHUB_API_ORIGIN}/repos/${encodedRepo(repository)}`;
  if ('pull' in target) {
    return pullPair(root, target.pull, fetcher);
  }
  if ('commit' in target) {
    return parentPair(root, target.commit, fetcher);
  }
  return commitsPair(repository, target, fetcher);
}
