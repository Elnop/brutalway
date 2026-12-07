import type {
  Fetched,
  GithubFetch,
  GithubRepoRef,
  SelectedPaths,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { fetchTreePaths } from '#src/features/github-source/lib/fetchTreePaths.ts';
import { selectPaths } from '#src/features/github-source/lib/selectPaths.ts';
import { tooManyFilesError } from '#src/features/github-source/lib/tooManyFilesError.ts';

export async function selectHeadPaths(
  repository: GithubRepoRef,
  head: string,
  fetcher: GithubFetch,
): Promise<Fetched<SelectedPaths>> {
  const tree = await fetchTreePaths(repository, head, fetcher);
  if ('error' in tree) {
    return tree;
  }
  const selected = selectPaths(tree.value, null);
  const tooMany = tooManyFilesError(selected.sources.length);
  return tooMany === null ? { value: selected } : { error: tooMany };
}
