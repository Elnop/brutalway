import { bestPatternMatch } from '#src/features/analysis/lib/bestPatternMatch.ts';
import { normalizePath } from '#src/features/analysis/lib/normalizePath.ts';
import type { TsconfigPaths } from '#src/features/analysis/types/ResolutionTypes.ts';

export function aliasTargets(tsconfig: TsconfigPaths | undefined, specifier: string): string[] {
  const match = tsconfig ? bestPatternMatch(Object.keys(tsconfig.paths), specifier) : null;
  if (!tsconfig || !match) {
    return [];
  }
  return (tsconfig.paths[match.pattern] ?? [])
    .map((target) => normalizePath(tsconfig.baseFolder, target.replaceAll('*', match.captured)))
    .filter((target) => target !== null);
}
