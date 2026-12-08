import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const NO_FOLDER = 'racine';

function foldersOf(path: string): string[] {
  return path.split('/').slice(0, -1);
}

function commonPrefix(left: string[], right: string[]): string[] {
  const length = left.findIndex((segment, index) => segment !== right[index]);
  return length === -1 ? left.slice(0, right.length) : left.slice(0, length);
}

function lastSegment(path: string): string {
  return path.split('/').at(-1) ?? path;
}

export function cycleLabel(graph: Graph, files: number[]): string {
  const paths = files.map((file) => graph.files[file]?.path ?? '');
  if (paths.length === 2) {
    return `${lastSegment(paths[0] ?? '')} ↔ ${lastSegment(paths[1] ?? '')}`;
  }
  const common = paths
    .map(foldersOf)
    .reduce(commonPrefix, paths[0] === undefined ? [] : foldersOf(paths[0]));
  return common.length === 0 ? NO_FOLDER : common.join('/');
}
