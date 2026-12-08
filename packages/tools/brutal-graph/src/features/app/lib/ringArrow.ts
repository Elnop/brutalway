import { RING_ARROW_HALF_WIDTH, RING_ARROW_LENGTH } from '#src/features/app/configs/AppConfig.ts';

export function ringArrow(tip: [number, number], from: [number, number]): [number, number][] {
  const length = Math.hypot(tip[0] - from[0], tip[1] - from[1]) || 1;
  const ux = (tip[0] - from[0]) / length;
  const uy = (tip[1] - from[1]) / length;
  const base: [number, number] = [tip[0] - ux * RING_ARROW_LENGTH, tip[1] - uy * RING_ARROW_LENGTH];
  return [
    tip,
    [base[0] - uy * RING_ARROW_HALF_WIDTH, base[1] + ux * RING_ARROW_HALF_WIDTH],
    [base[0] + uy * RING_ARROW_HALF_WIDTH, base[1] - ux * RING_ARROW_HALF_WIDTH],
  ];
}
