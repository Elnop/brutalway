import type {
  Depth,
  Focus,
  ItemKey,
  Reached,
  Structure,
  VisibleEdge,
} from '#src/features/app/AppTypes.ts';
import { edgeLinks } from '#src/features/app/lib/edgeLinks.ts';
import { leafKeysOf } from '#src/features/app/lib/leafKeysOf.ts';
import { levelsFrom } from '#src/features/app/lib/levelsFrom.ts';
import { nodeOf } from '#src/features/app/lib/nodeOf.ts';

type Extent = Pick<Focus, 'forward' | 'backward' | 'forwardCount' | 'backwardCount'>;

function allLevels(edges: VisibleEdge[], sources: ReadonlySet<ItemKey>, forward: boolean) {
  return levelsFrom(edges, sources, forward, Number.POSITIVE_INFINITY);
}

function extentOf(edges: VisibleEdge[], sources: ReadonlySet<ItemKey>): Extent {
  const ahead = allLevels(edges, sources, true);
  const behind = allLevels(edges, sources, false);
  return {
    forward: Math.max(0, ...ahead.values()),
    backward: Math.max(0, ...behind.values()),
    forwardCount: ahead.size,
    backwardCount: behind.size,
  };
}

export function reach(
  edges: VisibleEdge[],
  selected: ItemKey,
  structure: Structure,
  depth: Depth,
): Focus {
  const node = nodeOf(structure.root, selected);
  const sources = new Set(node === undefined ? [selected] : leafKeysOf(node));
  const limit = depth === 'all' ? Number.POSITIVE_INFINITY : depth;
  const reached: Reached = {
    sources,
    ahead: levelsFrom(edges, sources, true, limit),
    behind: levelsFrom(edges, sources, false, limit),
  };
  return {
    lit: new Set([selected, ...sources, ...reached.ahead.keys(), ...reached.behind.keys()]),
    ...edgeLinks(edges, reached),
    ...extentOf(edges, sources),
  };
}
