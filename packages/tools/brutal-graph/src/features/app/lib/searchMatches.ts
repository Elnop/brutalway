import type { ItemKey, StructNode, Structure } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type MatchWalk = { structure: Structure; matches: (file: number) => boolean; found: Set<ItemKey> };

function filesOf(walk: MatchWalk, node: StructNode): number[] {
  if (node.kind === 'file') {
    return [node.file];
  }
  if (node.kind === 'ext') {
    return node.files;
  }
  return [...walk.structure.leafOf].flatMap(([file, key]) => (key === node.key ? [file] : []));
}

function visit(walk: MatchWalk, node: StructNode): boolean {
  const hit =
    node.kind === 'dir' && node.open
      ? node.children.map((child) => visit(walk, child)).includes(true)
      : filesOf(walk, node).some(walk.matches);
  if (hit) {
    walk.found.add(node.key);
  }
  return hit;
}

export function searchMatches(graph: Graph, structure: Structure, query: string): Set<ItemKey> {
  const needle = query.trim().toLowerCase();
  const walk: MatchWalk = {
    structure,
    matches: (file) => (graph.files[file]?.path ?? '').toLowerCase().includes(needle),
    found: new Set(),
  };
  if (needle !== '') {
    for (const node of [structure.root, ...structure.ext]) {
      visit(walk, node);
    }
  }
  return walk.found;
}
