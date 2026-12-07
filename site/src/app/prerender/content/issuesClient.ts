import type { RoadmapIssue } from '@/features/docs/DocsTypes.ts';
import { issuesUrl } from '@/features/docs/lib/githubUrls.ts';
import { roadmapIssue } from '@/features/docs/lib/roadmapIssue.ts';

const ISSUES_TIMEOUT_MS = 30_000;
const ISSUES_PER_PAGE = 100;

function requestHeaders(token: string | undefined): Record<string, string> {
  return token === undefined || token === '' ? {} : { Authorization: `Bearer ${token}` };
}

async function issuePage(
  repo: string,
  page: number,
  token: string | undefined,
  signal: AbortSignal,
): Promise<unknown[]> {
  const response = await fetch(issuesUrl(repo, page), { signal, headers: requestHeaders(token) });
  if (!response.ok) {
    const hint = 'set GITHUB_TOKEN to authenticate, or ROADMAP_OFFLINE=1 to skip the roadmap';
    throw new Error(
      `GitHub answered ${String(response.status)} for the issues of ${repo}: ${hint}.`,
    );
  }
  const items: unknown = await response.json();
  if (!Array.isArray(items)) {
    throw new Error('GitHub answered with something other than a list of issues.');
  }
  return items.length < ISSUES_PER_PAGE
    ? items
    : [...items, ...(await issuePage(repo, page + 1, token, signal))];
}

export async function fetchIssues(
  repo: string,
  token: string | undefined,
  signal: AbortSignal,
): Promise<RoadmapIssue[]> {
  return (await issuePage(repo, 1, token, signal)).flatMap(roadmapIssue);
}

export function issuesTimeout(): AbortSignal {
  return AbortSignal.timeout(ISSUES_TIMEOUT_MS);
}
