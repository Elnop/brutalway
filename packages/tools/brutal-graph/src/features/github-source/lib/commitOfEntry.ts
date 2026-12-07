import { readField } from '#src/features/github-source/lib/readField.ts';
import type { CommitInfo } from '#src/shared/graph-format/GraphTypes.ts';

function firstParentOf(entry: unknown): string | null {
  const parents = readField(entry, 'parents');
  const parent = Array.isArray(parents) ? readField(parents[0], 'sha') : undefined;
  return typeof parent === 'string' ? parent : null;
}

export function commitOfEntry(entry: unknown): CommitInfo[] {
  const sha = readField(entry, 'sha');
  const commit = readField(entry, 'commit');
  const message = readField(commit, 'message');
  const date = readField(readField(commit, 'committer'), 'date');
  if (typeof sha !== 'string' || typeof message !== 'string' || typeof date !== 'string') {
    return [];
  }
  return [{ sha, parent: firstParentOf(entry), subject: message.split('\n')[0] ?? '', date }];
}
