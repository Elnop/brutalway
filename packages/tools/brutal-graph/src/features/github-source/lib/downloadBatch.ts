import { GITHUB_RAW_ORIGIN } from '#src/features/github-source/GithubSourceConfig.ts';
import type { DownloadRequest, Fetched } from '#src/features/github-source/GithubSourceTypes.ts';
import { fetchText } from '#src/features/github-source/lib/fetchText.ts';

export async function downloadBatch(
  request: DownloadRequest,
  paths: string[],
): Promise<Fetched<[string, string][]>> {
  const root = `${GITHUB_RAW_ORIGIN}/${request.repository.owner}/${request.repository.repo}`;
  const results = await Promise.all(
    paths.map((path) => fetchText(request.fetch, `${root}/${request.commit}/${path}`)),
  );
  const entries: [string, string][] = [];
  for (const [index, result] of results.entries()) {
    if ('error' in result) {
      return result;
    }
    entries.push([paths[index] ?? '', result.value]);
  }
  return { value: entries };
}
