import type { HotEntry, InfoItem, ItemKey, Structure } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const TOP_COUNT = 10;
const EXTERNAL_MARK = '◆ ';

function entryOf(
  sortLabel: string,
  shown: string,
  value: number,
  target: Partial<InfoItem>,
): HotEntry {
  return {
    sortLabel,
    value,
    item: { label: `${shown} · ${value}`, key: null, file: null, ...target },
  };
}

function fileEntries(graph: Graph, fileValues: number[], structure: Structure): HotEntry[] {
  return [...structure.leafOf.keys()].flatMap((file) => {
    const value = fileValues[file] ?? 0;
    const path = graph.files[file]?.path ?? '';
    return value > 0 ? [entryOf(path, path, value, { file })] : [];
  });
}

function externalEntries(structure: Structure, nodes: ReadonlyMap<ItemKey, number>): HotEntry[] {
  return structure.deps.flatMap((dep) => {
    const value = nodes.get(dep.key) ?? 0;
    const { name } = dep.external;
    return value > 0 ? [entryOf(name, `${EXTERNAL_MARK}${name}`, value, { key: dep.key })] : [];
  });
}

export function compareEntries(
  left: Pick<HotEntry, 'sortLabel' | 'value'>,
  right: Pick<HotEntry, 'sortLabel' | 'value'>,
): number {
  if (left.value !== right.value) {
    return right.value - left.value;
  }
  if (left.sortLabel === right.sortLabel) {
    return 0;
  }
  return left.sortLabel < right.sortLabel ? -1 : 1;
}

export function hotRanking(
  graph: Graph,
  fileValues: number[],
  structure: Structure,
  nodes: ReadonlyMap<ItemKey, number>,
): HotEntry[] {
  return [...fileEntries(graph, fileValues, structure), ...externalEntries(structure, nodes)]
    .toSorted(compareEntries)
    .slice(0, TOP_COUNT);
}
