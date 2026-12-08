import { MAX_IMPORT_PATHS } from '#src/features/app/configs/AppConfig.ts';
import type { ImportPaths } from '#src/features/app/AppTypes.ts';
import { followers } from '#src/features/app/lib/followers.ts';
import { shortestParents } from '#src/features/app/lib/shortestParents.ts';
import { unwoundPaths } from '#src/features/app/lib/unwoundPaths.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type Remembered = { graph: Graph; key: string; found: ImportPaths };

const memory: { last: Remembered | null } = { last: null };

function shortestPaths(next: number[][], from: number, to: number): number[][] {
  const parents = shortestParents(next, from, to);
  return parents === null ? [] : unwoundPaths(parents, from, to, MAX_IMPORT_PATHS);
}

function search(graph: Graph, from: number, to: number): ImportPaths {
  const next = followers(graph);
  const paths = shortestPaths(next, from, to);
  return { paths, reverse: paths.length === 0 && shortestPaths(next, to, from).length > 0 };
}

export function importPaths(graph: Graph, from: number, to: number): ImportPaths {
  const key = `${from}>${to}`;
  const { last } = memory;
  if (last?.graph === graph && last.key === key) {
    return last.found;
  }
  const found = search(graph, from, to);
  memory.last = { graph, key, found };
  return found;
}
