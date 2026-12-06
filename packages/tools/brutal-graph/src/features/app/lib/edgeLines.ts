import type {
  EdgeLines,
  EdgeStroke,
  EdgeTone,
  Focus,
  SceneContext,
  VisibleEdge,
} from '#src/features/app/AppTypes.ts';
import { clipEdge } from '#src/features/app/lib/clipEdge.ts';

function toneOf(focus: Focus | null, edge: string): EdgeTone {
  if (focus === null) {
    return 'plain';
  }
  if (focus.direct.has(edge)) {
    return 'direct';
  }
  return focus.chain.has(edge) ? 'chain' : 'dim';
}

function strokeOf(context: SceneContext, { a, b }: VisibleEdge): EdgeStroke[] {
  const from = context.scene.byKey.get(a);
  const to = context.scene.byKey.get(b);
  const ends = from === undefined || to === undefined ? null : clipEdge(from.rect, to.rect);
  if (ends === null) {
    return [];
  }
  const edge = `${a}|${b}`;
  return [{ edge, tone: toneOf(context.focus, edge), ...ends }];
}

export function edgeLines(context: SceneContext): EdgeLines {
  return { edges: context.edges.flatMap((edge) => strokeOf(context, edge)) };
}
