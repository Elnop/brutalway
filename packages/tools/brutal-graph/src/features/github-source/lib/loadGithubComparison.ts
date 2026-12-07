import type {
  GithubComparison,
  GithubComparisonTarget,
  GithubLoadOptions,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { fetchCompare } from '#src/features/github-source/lib/fetchCompare.ts';
import { loadSides } from '#src/features/github-source/lib/loadSides.ts';
import { resolveCommitPair } from '#src/features/github-source/lib/resolveCommitPair.ts';

export async function loadGithubComparison(
  target: GithubComparisonTarget,
  options: GithubLoadOptions,
): Promise<GithubComparison> {
  const repository = { owner: target.owner, repo: target.repo, ref: null, subdir: null };
  const pair = await resolveCommitPair(target, options.fetch);
  if ('error' in pair) {
    return pair;
  }
  const compared = await fetchCompare(repository, pair.value.base, pair.value.head, options.fetch);
  if ('error' in compared) {
    return compared;
  }
  return loadSides(
    { repository, pair: pair.value, compared: compared.value, useMergeBase: 'pull' in target },
    options,
  );
}
