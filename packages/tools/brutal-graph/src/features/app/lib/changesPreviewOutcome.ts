import type { ChangesPreviewState, ComparisonCapabilities } from '#src/features/app/AppTypes.ts';
import { changeSummary } from '#src/features/app/lib/changeSummary.ts';

type Load = ComparisonCapabilities['loadComparison'];

export async function changesPreviewOutcome(
  load: Load,
  signal: AbortSignal,
): Promise<ChangesPreviewState> {
  try {
    const comparison = await load({ kind: 'worktree', base: 'HEAD' }, { signal });
    return { status: 'ready', summary: changeSummary(comparison) };
  } catch {
    return { status: 'failed' };
  }
}
