import { RING_LINE_OFFSET, RING_NODE_RADIUS } from '#src/features/app/configs/AppConfig.ts';
import type { RingNode } from '#src/features/app/AppTypes.ts';

function unitOf(from: RingNode, to: RingNode): [number, number] {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return [(to.x - from.x) / length, (to.y - from.y) / length];
}

function shifted(node: RingNode, unit: [number, number], along: number, shift: number) {
  const point: [number, number] = [
    node.x + unit[0] * along - unit[1] * shift,
    node.y + unit[1] * along + unit[0] * shift,
  ];
  return point;
}

export function ringSegment(from: RingNode, to: RingNode, mirrored: boolean): [number, number][] {
  const unit = unitOf(from, to);
  const shift = mirrored ? RING_LINE_OFFSET : 0;
  return [
    shifted(from, unit, RING_NODE_RADIUS, shift),
    shifted(to, unit, -RING_NODE_RADIUS, shift),
  ];
}
