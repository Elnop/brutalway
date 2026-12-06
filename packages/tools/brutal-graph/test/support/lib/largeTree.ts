import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

function range(size: number): number[] {
  return Array.from({ length: size }, (_, index) => index);
}

function folderEdges(folder: string): Array<[string, string]> {
  return range(29).map((file) => [`${folder}/f${file}.ts`, `${folder}/f${file + 1}.ts`]);
}

export function largeTree(): Graph {
  const folders = range(5).flatMap((pkg) => range(10).map((mod) => `pkg${pkg}/mod${mod}`));
  const paths = folders.flatMap((folder) => range(30).map((file) => `${folder}/f${file}.ts`));
  const crossing = range(5).flatMap((pkg) => [
    ...range(9).map((mod): [string, string] => [
      `pkg${pkg}/mod${mod}/f0.ts`,
      `pkg${pkg}/mod${mod + 1}/f0.ts`,
    ]),
    ...(pkg > 0 ? [[`pkg${pkg - 1}/mod0/f0.ts`, `pkg${pkg}/mod0/f0.ts`] as [string, string]] : []),
  ]);
  return syntheticGraph(paths, [...folders.flatMap(folderEdges), ...crossing]);
}
