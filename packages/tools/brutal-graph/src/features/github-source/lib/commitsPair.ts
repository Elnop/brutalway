import type {
  CommitPair,
  Fetched,
  GithubFetch,
  GithubRepoRef,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { resolveCommit } from '#src/features/github-source/lib/resolveCommit.ts';

export async function commitsPair(
  repository: GithubRepoRef,
  refs: CommitPair,
  fetcher: GithubFetch,
): Promise<Fetched<CommitPair>> {
  const [base, head] = await Promise.all([
    resolveCommit({ ...repository, ref: refs.base }, fetcher),
    resolveCommit({ ...repository, ref: refs.head }, fetcher),
  ]);
  if ('error' in base) {
    return base;
  }
  return 'error' in head ? head : { value: { base: base.value, head: head.value } };
}
