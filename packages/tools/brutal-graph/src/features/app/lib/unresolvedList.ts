import { UNRESOLVED_LABEL } from '#src/features/app/configs/AppConfig.ts';
import type { InfoList, InfoScope } from '#src/features/app/AppTypes.ts';
import { filesUnder } from '#src/features/app/lib/filesUnder.ts';

export function unresolvedList(scope: InfoScope): InfoList | null {
  const inside = new Set(filesUnder(scope.graph, scope.structure, scope.structure.cwd));
  const items = scope.graph.unresolvedImports
    .filter((entry) => inside.has(entry.from))
    .map((entry) => ({
      label: `${entry.specifier} · ${scope.graph.files[entry.from]?.path ?? ''}`,
      key: null,
      file: entry.from,
    }));
  return items.length === 0 ? null : { label: `${UNRESOLVED_LABEL} (${items.length})`, items };
}
