import { CHANGES_VIEW_ID } from '#src/features/cli/CliConfig.ts';
import type { CompareSpec } from '#src/features/cli/CliTypes.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';
import { sourceRecord } from '#src/shared/graph-format/lib/sourceRecord.ts';

export function compareFragment(spec: CompareSpec): string {
  const source =
    spec.head === null
      ? ({ kind: 'worktree', base: spec.base } as const)
      : ({ kind: 'commits', base: spec.base, head: spec.head } as const);
  return formatFragment(CHANGES_VIEW_ID, sourceRecord(source));
}
