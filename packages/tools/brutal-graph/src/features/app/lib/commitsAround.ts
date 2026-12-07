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

export async function commitsAround(list: Lister, head: string | null): Promise<CommitInfo[]> {
  const tip = await tolerated(list());
  return head === null || holdsCommit(tip, head) ? tip : tolerated(list(head));
}
