import type {
  CommitPair,
  Fetched,
  GithubFetch,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { commitPairOf } from '#src/features/github-source/lib/commitPairOf.ts';
import { fetchJson } from '#src/features/github-source/lib/fetchJson.ts';
import { readField } from '#src/features/github-source/lib/readField.ts';

export async function pullPair(
  root: string,
  pull: number,
  fetcher: GithubFetch,
): Promise<Fetched<CommitPair>> {
  const url = `${root}/pulls/${pull}`;
  const payload = await fetchJson(fetcher, url);
  if ('error' in payload) {
    return payload;
  }
  return commitPairOf(
    readField(readField(payload.value, 'base'), 'sha'),
    readField(readField(payload.value, 'head'), 'sha'),
    url,
  );
}
