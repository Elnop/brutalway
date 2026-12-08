import { ROOT_LABEL } from '#src/features/app/configs/AppConfig.ts';
import { lastSegment } from '#src/features/app/lib/lastSegment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function foldersOf(path: string): string[] {
  return path.split('/').slice(0, -1);
}

function commonPrefix(left: string[], right: string[]): string[] {
  const length = left.findIndex((segment, index) => segment !== right[index]);
  return length === -1 ? left.slice(0, right.length) : left.slice(0, length);
}

export function cycleLabel(graph: Graph, files: number[]): string {
  const paths = files.map((file) => graph.files[file]?.path ?? '');
  if (paths.length === 2) {
    return `${lastSegment(paths[0] ?? '')} ↔ ${lastSegment(paths[1] ?? '')}`;
  }
  const common = paths
    .map(foldersOf)
    .reduce(commonPrefix, paths[0] === undefined ? [] : foldersOf(paths[0]));
  return common.length === 0 ? ROOT_LABEL : common.join('/');
}
