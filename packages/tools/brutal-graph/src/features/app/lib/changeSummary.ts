import { PREVIEW_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { ChangeSummary } from '#src/features/app/AppTypes.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';

export function changeSummary(comparison: Comparison): ChangeSummary {
  const { files } = comparison.diff;
  return {
    added: files.added.length,
    changed: files.changed.length + files.renamed.length,
    removed: files.removed.length,
  };
}

export function changeSummaryText({ added, changed, removed }: ChangeSummary): string {
  return added + changed + removed === 0
    ? PREVIEW_TEXTS.noChange
    : `+${added} ~${changed} −${removed}`;
}
