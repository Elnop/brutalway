import type { CommitInfo, ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

type Navigation = { previous: string | null; next: string | null };

const NOWHERE: Navigation = { previous: null, next: null };

function shownAsCommit(commit: CommitInfo | undefined): string | null {
  return commit === undefined || commit.parent === null ? null : commit.sha;
}

function previousOf(
  commits: CommitInfo[],
  position: number,
  kind: ComparisonSource['kind'],
): string | null {
  const showsOneCommit = kind === 'commit' || kind === 'default';
  return shownAsCommit(commits[showsOneCommit ? position + 1 : position]);
}

export function commitNavigation(
  commits: CommitInfo[],
  headCommit: string | null,
  kind: ComparisonSource['kind'],
): Navigation {
  if (headCommit === null) {
    return { previous: shownAsCommit(commits[0]), next: null };
  }
  const position = commits.findIndex((commit) => commit.sha === headCommit);
  if (position === -1) {
    return NOWHERE;
  }
  return {
    previous: previousOf(commits, position, kind),
    next: commits[position - 1]?.sha ?? null,
  };
}
