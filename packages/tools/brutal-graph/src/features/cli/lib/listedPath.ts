import { isAbsolute } from 'node:path';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function listedPath(graph: Graph, path: string | null): string | null {
  if (
    path === null ||
    path.includes('\0') ||
    isAbsolute(path) ||
    path.split(/[\\/]/u).includes('..')
  ) {
    return null;
  }
  return graph.files.some((file) => file.path === path) ? path : null;
}
