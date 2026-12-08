import { RING_LOOP_RADIUS } from '#src/features/app/configs/AppConfig.ts';
import type { RingNode } from '#src/features/app/AppTypes.ts';

const LOOP_ANGLES = [40, 110, 180, 250, 320];

function outwardOf(node: RingNode, centre: number): [number, number] {
  const length = Math.hypot(node.x - centre, node.y - centre);
  return length === 0 ? [0, -1] : [(node.x - centre) / length, (node.y - centre) / length];
}

export function ringLoop(node: RingNode, centre: number): [number, number][] {
  const [ox, oy] = outwardOf(node, centre);
  const middle: [number, number] = [node.x + ox * RING_LOOP_RADIUS, node.y + oy * RING_LOOP_RADIUS];
  const inward = Math.atan2(-oy, -ox);
  return LOOP_ANGLES.map((degrees): [number, number] => {
    const angle = inward + (degrees * Math.PI) / 180;
    return [
      middle[0] + RING_LOOP_RADIUS * Math.cos(angle),
      middle[1] + RING_LOOP_RADIUS * Math.sin(angle),
    ];
  });
}
