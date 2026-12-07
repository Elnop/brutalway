import type {
  EdgeLines,
  EdgeStroke,
  EdgeTone,
  Focus,
  SceneContext,
  VisibleEdge,
} from '#src/features/app/AppTypes.ts';
import { clipEdge } from '#src/features/app/lib/clipEdge.ts';
import { edgeDecorationOf } from '#src/features/app/lib/layerDecorations.ts';

function toneOf(focus: Focus | null, edge: string): EdgeTone {
  if (focus === null) {
    return 'plain';
  }
  if (focus.direct.has(edge)) {
    return 'direct';
  }
  return focus.chain.has(edge) ? 'chain' : 'dim';
}

function strokeOf(context: SceneContext, visible: VisibleEdge): EdgeStroke[] {
  const from = context.scene.byKey.get(visible.a);
  const to = context.scene.byKey.get(visible.b);
  const ends = from === undefined || to === undefined ? null : clipEdge(from.rect, to.rect);
  if (ends === null) {
    return [];
  }
  const edge = `${visible.a}|${visible.b}`;
  return [
    {
      edge,
      tone: toneOf(context.focus, edge),
      decoration: edgeDecorationOf(context.layer, visible),
      ...ends,
    },
  ];
}

export function edgeLines(context: SceneContext): EdgeLines {
  return { edges: context.edges.flatMap((edge) => strokeOf(context, edge)) };
}
