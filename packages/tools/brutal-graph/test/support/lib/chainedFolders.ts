import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

function folderChain(folder: string): Array<[string, string]> {
  return Array.from({ length: 17 }, (_, index) => [
    `${folder}/f${index}.ts`,
    `${folder}/f${index + 1}.ts`,
  ]);
}

export function chainedFolders(): Graph {
  const folders = ['a/b', 'a/c', 'a/d'];
  const files = folders.flatMap((folder) =>
    Array.from({ length: 18 }, (_, index) => `${folder}/f${index}.ts`),
  );
  return syntheticGraph(['z/x.ts', ...files], folders.flatMap(folderChain));
}
