import { GITHUB_API_ORIGIN } from '#src/features/github-source/GithubSourceConfig.ts';
import type {
  Fetched,
  GithubFetch,
  GithubRepoRef,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { fetchJson } from '#src/features/github-source/lib/fetchJson.ts';
import { readJsonString } from '#src/features/github-source/lib/readJsonString.ts';
import { encodedRepo } from '#src/features/github-source/lib/encodedPath.ts';

async function fetchStringField(
  fetcher: GithubFetch,
  url: string,
  field: string,
): Promise<Fetched<string>> {
  const payload = await fetchJson(fetcher, url);
  return 'error' in payload ? payload : readJsonString(payload.value, field, url);
}

export async function resolveCommit(
  repository: GithubRepoRef,
  fetcher: GithubFetch,
): Promise<Fetched<string>> {
  const base = `${GITHUB_API_ORIGIN}/repos/${encodedRepo(repository)}`;
  let ref = repository.ref;
  if (ref === null) {
    const branch = await fetchStringField(fetcher, base, 'default_branch');
    if ('error' in branch) {
      return branch;
    }
    ref = branch.value;
  }
  return fetchStringField(fetcher, `${base}/commits/${encodeURIComponent(ref)}`, 'sha');
}
