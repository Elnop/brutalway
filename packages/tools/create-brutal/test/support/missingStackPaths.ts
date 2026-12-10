import { existsSync, globSync } from 'node:fs';
import { join } from 'node:path';
import { sourceDirsOf } from '#test-support/sourceDirsOf.ts';
import type { Stack } from '#src/shared/features/stack/StackTypes.ts';

function pathsOf(stack: Stack, kind: 'remove' | 'move' | 'moveTarget' | 'edits'): string[] {
  return stack.changes.flatMap((change) => {
    if (kind === 'remove') return change.remove ?? [];
    if (kind === 'move') return Object.keys(change.move ?? {});
    if (kind === 'moveTarget') return Object.values(change.move ?? {});
    return (change.edits ?? []).map((edit) => edit.file);
  });
}

function mirroredTestOf(source: string): string {
  return source.replace(/^src\//u, 'test/unit/').replace(/\.(tsx?)$/u, '.test.$1');
}

function pathsCreatedByMoves(stack: Stack): Set<string> {
  const movedTo = pathsOf(stack, 'moveTarget');
  return new Set([...movedTo, ...movedTo.map(mirroredTestOf)]);
}

export function missingStackPaths(stack: Stack, repositoryRoot: string): string[] {
  const sourceDirs = sourceDirsOf(stack, repositoryRoot);
  const createdByMoves = pathsCreatedByMoves(stack);
  const missingGlobs = pathsOf(stack, 'remove').filter((path) =>
    sourceDirs.every((dir) => globSync(path, { cwd: dir }).length === 0),
  );
  const missingFiles = [...pathsOf(stack, 'move'), ...pathsOf(stack, 'edits')].filter(
    (path) => !createdByMoves.has(path) && sourceDirs.every((dir) => !existsSync(join(dir, path))),
  );
  return [...new Set([...missingGlobs, ...missingFiles])];
}
