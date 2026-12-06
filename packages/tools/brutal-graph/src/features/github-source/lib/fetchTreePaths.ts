import { GITHUB_API_ORIGIN } from '#src/features/github-source/GithubSourceConfig.ts';
import type {
  Fetched,
  GithubFetch,
  GithubRepoRef,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { fetchJson } from '#src/features/github-source/lib/fetchJson.ts';
import { parseTreePayload } from '#src/features/github-source/lib/parseTreePayload.ts';
import { encodedRepo } from '#src/features/github-source/lib/encodedPath.ts';

export async function fetchTreePaths(
  repository: GithubRepoRef,
  commit: string,
  fetcher: GithubFetch,
): Promise<Fetched<string[]>> {
  const repoUrl = `${GITHUB_API_ORIGIN}/repos/${encodedRepo(repository)}`;
  const url = `${repoUrl}/git/trees/${encodeURIComponent(commit)}?recursive=1`;
  const payload = await fetchJson(fetcher, url);
  return 'error' in payload ? payload : parseTreePayload(payload.value, url);
}
