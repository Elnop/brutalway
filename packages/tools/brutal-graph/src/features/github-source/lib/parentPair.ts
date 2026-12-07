import type {
  CommitPair,
  Fetched,
  GithubFetch,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { commitPairOf } from '#src/features/github-source/lib/commitPairOf.ts';
import { fetchJson } from '#src/features/github-source/lib/fetchJson.ts';
import { readField } from '#src/features/github-source/lib/readField.ts';

export async function parentPair(
  root: string,
  commit: string,
  fetcher: GithubFetch,
): Promise<Fetched<CommitPair>> {
  const url = `${root}/commits/${encodeURIComponent(commit)}`;
  const payload = await fetchJson(fetcher, url);
  if ('error' in payload) {
    return payload;
  }
  const parents = readField(payload.value, 'parents');
  const parent = Array.isArray(parents) ? readField(parents[0], 'sha') : undefined;
  if (parent === undefined) {
    return {
      error: { code: 'not-found', message: 'Ce commit n’a pas de parent à comparer.' },
    };
  }
  return commitPairOf(parent, readField(payload.value, 'sha'), url);
}
