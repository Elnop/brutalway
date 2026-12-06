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

function deepest(edges: VisibleEdge[], sources: ReadonlySet<ItemKey>, forward: boolean): number {
  return Math.max(0, ...levelsFrom(edges, sources, forward, Number.POSITIVE_INFINITY).values());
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
    forward: deepest(edges, sources, true),
    backward: deepest(edges, sources, false),
  };
}
