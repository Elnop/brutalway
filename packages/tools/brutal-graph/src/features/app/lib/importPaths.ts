import { MAX_IMPORT_PATHS } from '#src/features/app/AppConfig.ts';
import type { ImportPaths } from '#src/features/app/AppTypes.ts';
import { followers } from '#src/features/app/lib/followers.ts';
import { shortestParents } from '#src/features/app/lib/shortestParents.ts';
import { unwoundPaths } from '#src/features/app/lib/unwoundPaths.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const memory = new WeakMap<Graph, Map<string, ImportPaths>>();

function shortestPaths(next: number[][], from: number, to: number): number[][] {
  const parents = shortestParents(next, from, to);
  return parents === null ? [] : unwoundPaths(parents, from, to, MAX_IMPORT_PATHS);
}

function search(graph: Graph, from: number, to: number, hideTests: boolean): ImportPaths {
  const next = followers(graph, hideTests);
  const paths = shortestPaths(next, from, to);
  return { paths, reverse: paths.length === 0 && shortestPaths(next, to, from).length > 0 };
}

export function importPaths(
  graph: Graph,
  from: number,
  to: number,
  hideTests: boolean,
): ImportPaths {
  const queries = memory.get(graph) ?? new Map<string, ImportPaths>();
  memory.set(graph, queries);
  const key = `${from}>${to}:${hideTests}`;
  const found = queries.get(key) ?? search(graph, from, to, hideTests);
  queries.set(key, found);
  return found;
}
