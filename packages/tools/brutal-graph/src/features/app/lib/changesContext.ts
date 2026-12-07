import { stateLabel } from '#src/features/app/lib/stateLabel.ts';
import type { Comparison, ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

const WORKTREE = 'worktree';

function side(repo: Comparison['head']['repo']): string {
  return repo.commit === null ? WORKTREE : stateLabel(repo);
}

export function changesContext(source: ComparisonSource, comparison: Comparison): string {
  if (source.kind === 'pr') {
    return `PR #${source.number}`;
  }
  return `${side(comparison.base.repo)}..${side(comparison.head.repo)}`;
}
