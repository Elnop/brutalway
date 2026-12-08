import type { HotBox, HotDrawing } from '#src/features/app/AppTypes.ts';

function endsOf(centre: HotDrawing['centre'], item: HotBox): [number, number] {
  return item.side === 'out' ? [centre.x, item.x + item.w] : [centre.x + centre.w, item.x];
}

export function hotEdgePath(centre: HotDrawing['centre'], item: HotBox): string {
  const [start, end] = endsOf(centre, item);
  const middle = (start + end) / 2;
  const fromY = centre.y + centre.h / 2;
  const toY = item.y + item.h / 2;
  return `M ${start} ${fromY} C ${middle} ${fromY}, ${middle} ${toY}, ${end} ${toY}`;
}
