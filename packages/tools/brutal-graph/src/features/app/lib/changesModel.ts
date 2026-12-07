import type { ChangesModel, Ghosts } from '#src/features/app/AppTypes.ts';
import { changesIndex } from '#src/features/app/lib/changesIndex.ts';
import { drawnGraph } from '#src/features/app/lib/drawnGraph.ts';
import { positionsOf } from '#src/features/app/lib/filePositions.ts';
import { ghostEdges } from '#src/features/app/lib/ghostEdges.ts';
import { ghostExternalEdges } from '#src/features/app/lib/ghostExternalEdges.ts';
import { ghostExternals } from '#src/features/app/lib/ghostExternals.ts';
import { ghostFiles } from '#src/features/app/lib/ghostFiles.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';

function ghostsOf(comparison: Comparison): Ghosts {
  const files = ghostFiles(comparison);
  const externals = ghostExternals(comparison);
  const positions = positionsOf([...comparison.head.files, ...files]);
  return {
    files,
    edges: ghostEdges(comparison, positions),
    externals,
    externalEdges: ghostExternalEdges(comparison, {
      files: positions,
      externals: [...comparison.head.externals, ...externals],
    }),
  };
}

export function changesModel(comparison: Comparison): ChangesModel {
  const ghosts = ghostsOf(comparison);
  const drawn = drawnGraph(comparison.head, ghosts);
  const index = changesIndex(comparison, drawn, ghosts);
  return { graph: comparison.head, drawn, ghosts, comparison, index };
}
