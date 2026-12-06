import type { Fetched, GithubFetch } from '#src/features/github-source/GithubSourceTypes.ts';
import { mapHttpError } from '#src/features/github-source/lib/mapHttpError.ts';
import { networkError } from '#src/features/github-source/lib/networkError.ts';

export async function fetchChecked(fetcher: GithubFetch, url: string): Promise<Fetched<Response>> {
  try {
    const response = await fetcher(url);
    return response.ok ? { value: response } : { error: mapHttpError(response) };
  } catch {
    return { error: networkError(url) };
  }
}
