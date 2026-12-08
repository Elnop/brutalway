import {
  RING_CHAR_WIDTH,
  RING_MARGIN,
  RING_MAX_NAMED,
  RING_MIN_TEXT,
  RING_PAIR_RADIUS,
  RING_SINGLE_RADIUS,
} from '#src/features/app/configs/AppConfig.ts';
import type { RingNode } from '#src/features/app/AppTypes.ts';

export function ringRadius(count: number): number {
  if (count < 2) {
    return RING_SINGLE_RADIUS;
  }
  if (count === 2) {
    return RING_PAIR_RADIUS;
  }
  return Math.ceil((RING_MIN_TEXT * RING_CHAR_WIDTH) / (2 * Math.sin(Math.PI / count)));
}

export function ringSize(count: number): number {
  return 2 * (ringRadius(count) + RING_MARGIN);
}

export function ringNodes(order: number[]): RingNode[] {
  const radius = ringRadius(order.length);
  const centre = ringSize(order.length) / 2;
  return order.map((file, position) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * position) / order.length;
    const spread = order.length < 2 ? 0 : radius;
    return {
      file,
      x: centre + spread * Math.cos(angle),
      y: centre + spread * Math.sin(angle),
      named: order.length <= RING_MAX_NAMED,
    };
  });
}
