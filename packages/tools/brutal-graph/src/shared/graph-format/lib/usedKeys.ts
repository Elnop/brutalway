import type { ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

export function usedKeys(source: ComparisonSource): string[] {
  switch (source.kind) {
    case 'pr':
      return ['pr'];
    case 'commit':
      return ['commit'];
    case 'commits':
      return ['base', 'head'];
    case 'worktree':
      return ['base'];
    case 'default':
      return [];
  }
}
