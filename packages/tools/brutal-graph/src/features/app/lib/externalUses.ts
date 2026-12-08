import { USE_SECTIONS } from '#src/features/app/configs/AppConfig.ts';
import type { ExternalUse, UseLocation, UseSection } from '#src/features/app/AppTypes.ts';
import { depKeyOf } from '#src/features/app/lib/depKey.ts';
import { externalKindLabel, externalLabel } from '#src/features/app/lib/externalLabel.ts';
import type { ExternalLocation, Graph } from '#src/shared/graph-format/GraphTypes.ts';

const EMPTY_SECTION = 'Aucun.';

function locationOf(location: ExternalLocation): UseLocation {
  const position = `${location.line}:${location.column}`;
  return { text: location.target === undefined ? position : `${position} · ${location.target}` };
}

function uniqueLocations(locations: UseLocation[]): UseLocation[] {
  return [...new Map(locations.map((location) => [location.text, location])).values()];
}

function compareLocations(left: ExternalLocation, right: ExternalLocation): number {
  return left.line - right.line || left.column - right.column;
}

function usesOf(graph: Graph, file: number, kinds: readonly string[]): ExternalUse[] {
  const locations = new Map<number, ExternalLocation[]>();
  for (const edge of graph.externalEdges) {
    const external = graph.externals[edge.to];
    if (edge.from === file && external !== undefined && kinds.includes(external.kind)) {
      locations.set(edge.to, [...(locations.get(edge.to) ?? []), ...edge.locations]);
    }
  }
  return [...locations]
    .toSorted(([left], [right]) => left - right)
    .flatMap(([index, found]) => {
      const external = graph.externals[index];
      return external === undefined
        ? []
        : [
            {
              key: depKeyOf(external.id),
              label: externalLabel(external),
              kind: externalKindLabel(external),
              locations: uniqueLocations(found.toSorted(compareLocations).map(locationOf)),
            },
          ];
    });
}

export function externalUses(graph: Graph, file: number, shown: readonly string[]): UseSection[] {
  return USE_SECTIONS.flatMap((section) => {
    const kinds = section.kinds.filter((kind) => shown.includes(kind));
    return kinds.length === 0
      ? []
      : [{ label: section.label, empty: EMPTY_SECTION, uses: usesOf(graph, file, kinds) }];
  });
}
