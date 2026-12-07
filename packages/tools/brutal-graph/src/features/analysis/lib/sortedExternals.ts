import { compareText } from '#src/features/analysis/lib/compareText.ts';
import { externalOfUse } from '#src/features/analysis/lib/externalOfUse.ts';
import type { ExternalUse } from '#src/features/analysis/types/ExternalsTypes.ts';
import type { GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';

export function sortedExternals(uses: ExternalUse[]): GraphExternal[] {
  const byId = new Map(uses.map((use) => [externalOfUse(use).id, externalOfUse(use)]));
  return [...byId.values()].toSorted(
    (a, b) => compareText(a.kind, b.kind) || compareText(a.name, b.name),
  );
}
