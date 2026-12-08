import { ROLE_LABELS } from '#src/features/app/configs/AppConfig.ts';
import type { InfoItem, InfoList } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type FileBasics = {
  title: string;
  subtitle: string;
  facts: Array<[string, string]>;
  lists: InfoList[];
};

function linkedFiles(graph: Graph, file: number, forward: boolean, hideTests: boolean): InfoItem[] {
  const { files, edges } = graph;
  const others = edges
    .filter((edge) => (forward ? edge.from : edge.to) === file)
    .map((edge) => (forward ? edge.to : edge.from))
    .filter((other) => !(hideTests && files[other]?.role === 'test'));
  return [...new Set(others)]
    .map((other) => ({ label: files[other]?.path ?? '', key: null, file: other }))
    .toSorted((left, right) => left.label.localeCompare(right.label));
}

export function fileBasics(graph: Graph, file: number, hideTests: boolean): FileBasics {
  const entry = graph.files[file];
  const imports = linkedFiles(graph, file, true, hideTests);
  const importers = linkedFiles(graph, file, false, hideTests);
  return {
    title: entry?.path ?? '',
    subtitle: `Fichier · ${entry === undefined ? '' : ROLE_LABELS[entry.role]}`,
    facts: [
      ['octets', String(entry?.size ?? 0)],
      ['importe', String(imports.length)],
      ['importé par', String(importers.length)],
    ],
    lists: [
      { label: 'Importe ↓', items: imports },
      { label: 'Importé par ↑', items: importers },
    ],
  };
}
