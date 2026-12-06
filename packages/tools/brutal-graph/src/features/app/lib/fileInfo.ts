import { ROLE_LABELS } from '#src/features/app/AppConfig.ts';
import type { Focus, InfoItem, InfoModel, InfoScope } from '#src/features/app/AppTypes.ts';
import { reachFacts } from '#src/features/app/lib/reachFacts.ts';

function isShown(scope: InfoScope, file: number): boolean {
  return !(scope.state.hideTests && scope.graph.files[file]?.role === 'test');
}

function linkedFiles(scope: InfoScope, file: number, forward: boolean): InfoItem[] {
  const { files, edges } = scope.graph;
  const others = edges
    .filter((edge) => (forward ? edge.from : edge.to) === file)
    .map((edge) => (forward ? edge.to : edge.from))
    .filter((other) => isShown(scope, other));
  return [...new Set(others)]
    .map((other) => ({ label: files[other]?.path ?? '', key: null, file: other }))
    .toSorted((left, right) => left.label.localeCompare(right.label));
}

export function fileInfo(scope: InfoScope, file: number, focus: Focus): InfoModel {
  const entry = scope.graph.files[file];
  const imports = linkedFiles(scope, file, true);
  const importers = linkedFiles(scope, file, false);
  return {
    title: entry?.path ?? '',
    subtitle: `Fichier · ${entry === undefined ? '' : ROLE_LABELS[entry.role]}`,
    facts: [
      ['octets', String(entry?.size ?? 0)],
      ['importe', String(imports.length)],
      ['importé par', String(importers.length)],
      ...reachFacts(focus),
    ],
    lists: [
      { label: 'Importe ↓', items: imports },
      { label: 'Importé par ↑', items: importers },
    ],
    file,
  };
}
