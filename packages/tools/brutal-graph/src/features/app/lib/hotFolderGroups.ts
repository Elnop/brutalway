import { HOT_ROOT_LABEL } from '#src/features/app/AppConfig.ts';
import type { HotGroup, Neighbour } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function parentOf(path: string): string {
  const slash = path.lastIndexOf('/');
  return slash < 0 ? '' : path.slice(0, slash);
}

export function depthOf(key: string): number {
  return key === '' ? 0 : key.split('/').length;
}

export function newGroup(key: string): HotGroup {
  const label = key === '' ? HOT_ROOT_LABEL : key;
  return { key, label, count: 0, typeOnly: 0, files: [], parts: [], openable: true };
}

export function groupByFolder(graph: Graph, neighbours: Neighbour[]): HotGroup[] {
  const groups = new Map<string, HotGroup>();
  for (const neighbour of neighbours) {
    const key = parentOf(graph.files[neighbour.file]?.path ?? '');
    const group = groups.get(key) ?? newGroup(key);
    group.files.push(neighbour);
    group.count += 1;
    group.typeOnly += neighbour.typeOnly ? 1 : 0;
    groups.set(key, group);
  }
  return [...groups.values()];
}
