import { useEffect, useRef, useState } from 'react';
import { commitsAround, holdsCommit } from '#src/features/app/lib/commitsAround.ts';
import type { CommitInfo } from '#src/shared/graph-format/GraphTypes.ts';

type Lister = (from?: string) => Promise<CommitInfo[]>;

export function useCommits(list: Lister | undefined, head: string | null): CommitInfo[] {
  const [commits, setCommits] = useState<CommitInfo[]>([]);
  const latest = useRef({ list, commits });
  useEffect(() => {
    latest.current = { list, commits };
  });
  useEffect(() => {
    const { list: lister, commits: known } = latest.current;
    if (lister === undefined || holdsCommit(known, head)) {
      return undefined;
    }
    let live = true;
    void commitsAround(lister, head).then((found) => live && setCommits(found));
    return () => {
      live = false;
    };
  }, [head]);
  return list === undefined ? [] : commits;
}
