import { GITHUB_API_ORIGIN } from '#src/features/github-source/GithubSourceConfig.ts';
import type {
  ComparedFile,
  CompareListing,
  Fetched,
  GithubFetch,
  GithubRepoRef,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { encodedRepo } from '#src/features/github-source/lib/encodedPath.ts';
import { fetchJson } from '#src/features/github-source/lib/fetchJson.ts';
import { readField } from '#src/features/github-source/lib/readField.ts';

function comparedFile(entry: unknown): ComparedFile[] {
  const filename = readField(entry, 'filename');
  const status = readField(entry, 'status');
  const previous = readField(entry, 'previous_filename');
  const changes = readField(entry, 'changes');
  if (typeof filename !== 'string' || typeof status !== 'string') {
    return [];
  }
  return [
    {
      filename,
      status,
      previous: typeof previous === 'string' ? previous : null,
      changes: typeof changes === 'number' ? changes : 1,
    },
  ];
}

export async function fetchCompare(
  repository: GithubRepoRef,
  base: string,
  head: string,
  fetcher: GithubFetch,
): Promise<Fetched<CompareListing>> {
  const root = `${GITHUB_API_ORIGIN}/repos/${encodedRepo(repository)}`;
  const url = `${root}/compare/${encodeURIComponent(base)}...${encodeURIComponent(head)}`;
  const payload = await fetchJson(fetcher, url);
  if ('error' in payload) {
    return payload;
  }
  const mergeBase = readField(readField(payload.value, 'merge_base_commit'), 'sha');
  const files = readField(payload.value, 'files');
  if (typeof mergeBase !== 'string' || !Array.isArray(files)) {
    return { error: { code: 'network', message: `Réponse GitHub inattendue (${url}).` } };
  }
  return { value: { mergeBase, files: files.flatMap(comparedFile) } };
}
