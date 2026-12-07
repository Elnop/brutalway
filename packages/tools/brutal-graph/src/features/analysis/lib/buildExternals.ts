import { groupedExternalEdges } from '#src/features/analysis/lib/groupedExternalEdges.ts';
import { sortedExternals } from '#src/features/analysis/lib/sortedExternals.ts';
import type { ExternalsResult, ExternalUse } from '#src/features/analysis/types/ExternalsTypes.ts';

export function buildExternals(usesByFile: ExternalUse[][]): ExternalsResult {
  const uses = usesByFile.flatMap((fileUses, from) => fileUses.map((use) => ({ from, use })));
  const externals = sortedExternals(uses.map(({ use }) => use));
  const indexOfId = new Map(externals.map((external, index) => [external.id, index]));
  return { externals, externalEdges: groupedExternalEdges(uses, indexOfId) };
}
