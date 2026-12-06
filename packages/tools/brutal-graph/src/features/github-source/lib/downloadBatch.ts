import { GITHUB_RAW_ORIGIN } from '#src/features/github-source/GithubSourceConfig.ts';
import type { DownloadRequest, Fetched } from '#src/features/github-source/GithubSourceTypes.ts';
import { fetchText } from '#src/features/github-source/lib/fetchText.ts';
import { encodedPath, encodedRepo } from '#src/features/github-source/lib/encodedPath.ts';

export async function downloadBatch(
  request: DownloadRequest,
  paths: string[],
): Promise<Fetched<[string, string][]>> {
  const root = `${GITHUB_RAW_ORIGIN}/${encodedRepo(request.repository)}`;
  const results = await Promise.all(
    paths.map((path) =>
      fetchText(
        request.fetch,
        `${root}/${encodeURIComponent(request.commit)}/${encodedPath(path)}`,
      ),
    ),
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
