import type { DepNode, Focus, InfoModel, InfoScope } from '#src/features/app/AppTypes.ts';
import { externalKindLabel, externalLabel } from '#src/features/app/lib/externalLabel.ts';
import { reachFacts } from '#src/features/app/lib/reachFacts.ts';

function capitalized(text: string): string {
  return `${text.slice(0, 1).toUpperCase()}${text.slice(1)}`;
}

function usageCount(scope: InfoScope, item: DepNode): number {
  const users = new Set(item.files);
  return scope.graph.externalEdges
    .filter((edge) => edge.to === item.index && users.has(edge.from))
    .reduce((total, edge) => total + edge.locations.length, 0);
}

export function depInfo(scope: InfoScope, item: DepNode, focus: Focus): InfoModel {
  const { files } = scope.graph;
  return {
    title: externalLabel(item.external),
    subtitle: capitalized(externalKindLabel(item.external)),
    facts: [
      ['fichiers', String(item.files.length)],
      ['utilisations', String(usageCount(scope, item))],
      ...reachFacts(focus),
    ],
    lists: [
      {
        label: 'Fichiers qui l’utilisent',
        items: item.files
          .map((file) => ({ label: files[file]?.path ?? '', key: null, file }))
          .toSorted((left, right) => left.label.localeCompare(right.label)),
      },
    ],
    file: null,
  };
}
