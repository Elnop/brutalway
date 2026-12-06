import type { Fetched, GithubFetch } from '#src/features/github-source/GithubSourceTypes.ts';
import { fetchChecked } from '#src/features/github-source/lib/fetchChecked.ts';
import { networkError } from '#src/features/github-source/lib/networkError.ts';

export async function fetchText(fetcher: GithubFetch, url: string): Promise<Fetched<string>> {
  const response = await fetchChecked(fetcher, url);
  if ('error' in response) {
    return response;
  }
  try {
    return { value: await response.value.text() };
  } catch {
    return { error: networkError(url) };
  }
}
