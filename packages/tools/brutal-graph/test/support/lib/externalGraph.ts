import type { Graph, GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';
import type { ExternalUse } from '#test/support/lib/ExternalsTypes.ts';
import {
  GITHUB,
  NODE_FS,
  OWN_API,
  REACT,
  SAMPLE_PATHS,
  SAMPLE_USES,
  UNKNOWN_TARGET,
} from '#test/support/lib/ExternalsConfig.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

export function externalGraph(
  paths: string[],
  edges: Array<[string, string]>,
  externals: GraphExternal[],
  uses: ExternalUse[],
): Graph {
  return {
    ...syntheticGraph(paths, edges),
    externals,
    externalEdges: uses.map((use) => ({
      from: paths.indexOf(use.file),
      to: externals.findIndex((external) => external.id === use.external),
      kind: use.kind ?? 'static',
      locations: use.locations ?? [{ line: 1, column: 1 }],
    })),
  };
}

export function sampleExternalGraph(): Graph {
  const externals = [REACT, NODE_FS, GITHUB, OWN_API, UNKNOWN_TARGET];
  return externalGraph(SAMPLE_PATHS, [['main.ts', 'lib/a.ts']], externals, SAMPLE_USES);
}
