import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const HUB_PATH = 'hub/hub.ts';

export function hubGraphOf(importerPaths: string[]): Graph {
  return syntheticGraph(
    [HUB_PATH, ...importerPaths],
    importerPaths.map((path): [string, string] => [path, HUB_PATH]),
  );
}

export function hubGraph(folders: number[]): Graph {
  return hubGraphOf(
    folders.flatMap((count, folder) =>
      Array.from({ length: count }, (_, index) => `app/f${folder}/m${index}.ts`),
    ),
  );
}
