import { COMMIT_PAGES } from '#src/features/app/configs/AppConfig.ts';
import type { CommitInfo } from '#src/shared/graph-format/GraphTypes.ts';

type Lister = (from?: string) => Promise<CommitInfo[]>;

export function holdsCommit(commits: CommitInfo[], head: string | null): boolean {
  return commits.length > 0 && (head === null || commits.some((commit) => commit.sha === head));
}

async function tolerated(listing: Promise<CommitInfo[]>): Promise<CommitInfo[]> {
  try {
    return await listing;
  } catch {
    return [];
  }
}

async function paged(
  list: Lister,
  commits: CommitInfo[],
  head: string,
  pages: number,
): Promise<CommitInfo[]> {
  const last = commits.at(-1);
  if (holdsCommit(commits, head) || last === undefined || pages === 0) {
    return commits;
  }
  const known = new Set(commits.map((commit) => commit.sha));
  const fresh = (await tolerated(list(last.sha))).filter((commit) => !known.has(commit.sha));
  return fresh.length === 0 ? commits : paged(list, [...commits, ...fresh], head, pages - 1);
}

export async function commitsAround(list: Lister, head: string | null): Promise<CommitInfo[]> {
  const tip = await tolerated(list());
  if (head === null || holdsCommit(tip, head)) {
    return tip;
  }
  const reached = await paged(list, tip, head, COMMIT_PAGES);
  return holdsCommit(reached, head) ? reached : tolerated(list(head));
}
