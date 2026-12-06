import type { PlacedItem, Rect } from '#src/features/app/AppTypes.ts';

function overlaps(left: Rect, right: Rect): boolean {
  return (
    left.x < right.x + right.w &&
    right.x < left.x + left.w &&
    left.y < right.y + right.h &&
    right.y < left.y + left.h
  );
}

export function overlapCount(group: PlacedItem[]): number {
  return group
    .flatMap((left, position) => group.slice(position + 1).map((right) => [left, right] as const))
    .filter(([left, right]) => overlaps(left.rect, right.rect)).length;
}
