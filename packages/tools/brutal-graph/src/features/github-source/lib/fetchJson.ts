import type { Fetched, GithubFetch } from '#src/features/github-source/GithubSourceTypes.ts';
import { fetchChecked } from '#src/features/github-source/lib/fetchChecked.ts';
import { networkError } from '#src/features/github-source/lib/networkError.ts';

export async function fetchJson(fetcher: GithubFetch, url: string): Promise<Fetched<unknown>> {
  const response = await fetchChecked(fetcher, url);
  if ('error' in response) {
    return response;
  }
  try {
    return { value: await response.value.json() };
  } catch {
    return { error: networkError(url) };
  }
}
