import { HEAD_HALF, HEAD_LENGTH, MAX_EDGE_WIDTH } from '#src/features/app/AppConfig.ts';
import type {
  EdgeLines,
  EdgeSegment,
  EdgeTone,
  Focus,
  Point,
  SceneContext,
  VisibleEdge,
} from '#src/features/app/AppTypes.ts';
import { edgeShape } from '#src/features/app/lib/edgeShape.ts';

type Stroke = { edge: string; width: number; tone: EdgeTone };

function toneOf(focus: Focus | null, edge: string): EdgeTone {
  if (focus === null) {
    return 'plain';
  }
  if (focus.direct.has(edge)) {
    return 'direct';
  }
  return focus.chain.has(edge) ? 'chain' : 'dim';
}

function strokeOf(focus: Focus | null, { a, b, n }: VisibleEdge): Stroke {
  const edge = `${a}|${b}`;
  const tone = toneOf(focus, edge);
  const width = Math.min(MAX_EDGE_WIDTH, 1 + Math.log2(n));
  return { edge, tone, width: tone === 'direct' ? width + 1 : width };
}

function segmentsOf(line: Point[], stroke: Stroke): EdgeSegment[] {
  return line.slice(1).map((end, index) => {
    const start = line[index] ?? end;
    return {
      key: `${stroke.edge}|${index}`,
      x: start.x,
      y: start.y,
      length: Math.hypot(end.x - start.x, end.y - start.y),
      angle: (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI,
      ...stroke,
    };
  });
}

function edgeLine(context: SceneContext, edge: VisibleEdge): EdgeLines {
  const from = context.scene.byKey.get(edge.a);
  const to = context.scene.byKey.get(edge.b);
  if (from === undefined || to === undefined) {
    return { segments: [], heads: [] };
  }
  const stroke = strokeOf(context.focus, edge);
  const shape = edgeShape(from.rect, to.rect);
  const head = { x: shape.tip.x - HEAD_LENGTH, y: shape.tip.y - HEAD_HALF, angle: shape.angle };
  return {
    segments: segmentsOf(shape.line, stroke),
    heads: [{ edge: stroke.edge, tone: stroke.tone, ...head }],
  };
}

export function edgeLines(context: SceneContext): EdgeLines {
  const lines = context.edges.map((edge) => edgeLine(context, edge));
  return {
    segments: lines.flatMap((line) => line.segments),
    heads: lines.flatMap((line) => line.heads),
  };
}
