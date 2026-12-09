import { existsSync, globSync } from 'node:fs';
import { join } from 'node:path';
import type { Stack } from '#src/shared/stack/StackTypes.ts';

function pathsOf(stack: Stack, kind: 'remove' | 'move' | 'edits'): string[] {
  return stack.changes.flatMap((change) => {
    if (kind === 'remove') return change.remove ?? [];
    if (kind === 'move') return Object.keys(change.move ?? {});
    return (change.edits ?? []).map((edit) => edit.file);
  });
}

export function missingStackPaths(stack: Stack, repositoryRoot: string): string[] {
  const templateDir = join(repositoryRoot, stack.directory);
  const missingGlobs = pathsOf(stack, 'remove').filter(
    (path) => globSync(path, { cwd: templateDir }).length === 0,
  );
  const missingFiles = [...pathsOf(stack, 'move'), ...pathsOf(stack, 'edits')].filter(
    (path) => !existsSync(join(templateDir, path)),
  );
  return [...new Set([...missingGlobs, ...missingFiles])];
}
