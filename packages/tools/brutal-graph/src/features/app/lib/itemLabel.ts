import type { ItemKey, Structure } from '#src/features/app/AppTypes.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';
import { lastSegment } from '#src/features/app/lib/lastSegment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function itemLabel(graph: Graph, structure: Structure, key: ItemKey): string {
  const item = itemOf(structure, key);
  if (item?.kind === 'file') {
    return lastSegment(graph.files[item.file]?.path ?? '');
  }
  if (item?.kind === 'dir') {
    return `${item.path === '' ? graph.repo.label : lastSegment(item.path)}/`;
  }
  return item === undefined ? key : `${item.group}${item.isFile ? '' : '/'}`;
}
