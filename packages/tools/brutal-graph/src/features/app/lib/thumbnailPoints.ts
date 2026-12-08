import type { RingDrawing, ThumbnailPoints } from '#src/features/app/AppTypes.ts';

export function thumbnailPoints(drawing: RingDrawing): ThumbnailPoints {
  const points = [
    ...drawing.nodes.map(({ x, y }) => [x, y]),
    ...drawing.lines.flatMap((line) => [...line.points, ...line.arrow]),
  ];
  return { xs: points.map(([x = 0]) => x), ys: points.map(([, y = 0]) => y) };
}
