import { globSync } from 'node:fs';
import { join } from 'node:path';
import type { Stack } from '#src/shared/features/stack/StackTypes.ts';

function overlayDirs(stack: Stack, repositoryRoot: string): string[] {
  const overlaysRoot = join(repositoryRoot, 'packages/tools/create-brutal/overlays', stack.id);
  return globSync('*/', { cwd: overlaysRoot }).map((name) => join(overlaysRoot, name));
}

export function sourceDirsOf(stack: Stack, repositoryRoot: string): string[] {
  return [join(repositoryRoot, stack.directory), ...overlayDirs(stack, repositoryRoot)];
}
