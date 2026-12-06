import type {
  Fetched,
  GithubFetch,
  GithubRepoRef,
  RepoListing,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { fetchTreePaths } from '#src/features/github-source/lib/fetchTreePaths.ts';
import { resolveCommit } from '#src/features/github-source/lib/resolveCommit.ts';
import { selectPaths } from '#src/features/github-source/lib/selectPaths.ts';

export async function listRepoFiles(
  repository: GithubRepoRef,
  fetcher: GithubFetch,
): Promise<Fetched<RepoListing>> {
  const commit = await resolveCommit(repository, fetcher);
  if ('error' in commit) {
    return commit;
  }
  const tree = await fetchTreePaths(repository, commit.value, fetcher);
  if ('error' in tree) {
    return tree;
  }
  const selected = selectPaths(tree.value, repository.subdir);
  return { value: { commit: commit.value, sources: selected.sources, paths: selected.kept } };
}
