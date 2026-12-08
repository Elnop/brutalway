import { UNREACHABLE } from '#src/features/app/configs/AppConfig.ts';
import { serverResponse } from '#src/features/app/clients/GraphServerClient.ts';
import { comparisonQuery } from '#src/features/app/lib/comparisonQuery.ts';
import { isCommitList } from '#src/features/app/lib/isCommitList.ts';
import type {
  CommitInfo,
  Comparison,
  ComparisonLoadOptions,
  ComparisonSource,
} from '#src/shared/graph-format/GraphTypes.ts';
import { parseComparisonJson } from '#src/features/app/lib/parseComparisonJson.ts';

export async function fetchComparisonOffer(): Promise<boolean> {
  const response = await serverResponse('/capabilities');
  if (response === null || !response.ok) {
    return false;
  }
  const offer: unknown = await response.json().catch(() => null);
  return typeof offer === 'object' && offer !== null && Reflect.get(offer, 'comparison') === true;
}

export async function fetchComparison(
  source: ComparisonSource,
  options?: ComparisonLoadOptions,
): Promise<Comparison> {
  const response = await serverResponse(`/compare?${comparisonQuery(source)}`, options?.signal);
  if (response === null) {
    throw new Error(UNREACHABLE);
  }
  const parsed = parseComparisonJson(await response.text());
  if ('error' in parsed) {
    throw new Error(parsed.error);
  }
  return parsed;
}

export async function fetchCommits(from?: string): Promise<CommitInfo[]> {
  const query = from === undefined ? '' : `?${new URLSearchParams({ from }).toString()}`;
  const response = await serverResponse(`/commits${query}`);
  if (response === null) {
    throw new Error(UNREACHABLE);
  }
  const commits: unknown = await response.json().catch(() => null);
  if (!isCommitList(commits)) {
    throw new Error(`Le serveur a répondu ${response.status} pour /commits.`);
  }
  return commits;
}
