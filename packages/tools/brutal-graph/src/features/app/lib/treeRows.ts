import type { FolderIndex, TreeRow, TreeWalk, ViewState } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function pathOf(walk: TreeWalk, file: number): string {
  return walk.graph.files[file]?.path ?? '';
}

function fileRows(walk: TreeWalk, files: number[], depth: number): TreeRow[] {
  return files
    .filter((file) => pathOf(walk, file).toLowerCase().includes(walk.query))
    .toSorted((left, right) => pathOf(walk, left).localeCompare(pathOf(walk, right)))
    .map((file) => ({
      kind: 'file',
      path: pathOf(walk, file),
      file,
      depth,
      isCwd: false,
      isSelected: walk.state.selected === `f:${file}`,
      open: false,
    }));
}

function folderRows(walk: TreeWalk, path: string, depth: number): TreeRow[] {
  const entry = walk.index.dirs.get(path);
  return [
    ...(entry?.dirs ?? []).flatMap((child) => dirRows(walk, child, depth)),
    ...fileRows(walk, entry?.files ?? [], depth),
  ];
}

function dirRows(walk: TreeWalk, path: string, depth: number): TreeRow[] {
  const inner = folderRows(walk, path, depth + 1);
  if (inner.length === 0) {
    return [];
  }
  const open = walk.query !== '' || walk.state.treeOpen.has(path);
  const row: TreeRow = {
    kind: 'dir',
    path,
    file: null,
    depth,
    isCwd: walk.state.cwd === path,
    isSelected: walk.state.selected === `d:${path}`,
    open,
  };
  return open ? [row, ...inner] : [row];
}

export function treeRows(graph: Graph, state: ViewState, index: FolderIndex): TreeRow[] {
  return folderRows({ graph, state, index, query: state.query.trim().toLowerCase() }, '', 0);
}
