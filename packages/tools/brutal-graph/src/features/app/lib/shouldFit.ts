import type { FitSnapshot, Insets } from '#src/features/app/AppTypes.ts';

function sameInsets(left: Insets, right: Insets): boolean {
  return (
    left.top === right.top &&
    left.bottom === right.bottom &&
    left.left === right.left &&
    left.right === right.right
  );
}

export function shouldFit(last: FitSnapshot | null, next: FitSnapshot): boolean {
  if (next.size.w <= 0 || next.size.h <= 0) {
    return false;
  }
  return (
    last === null ||
    last.key !== next.key ||
    last.size.w !== next.size.w ||
    last.size.h !== next.size.h ||
    !sameInsets(last.insets, next.insets)
  );
}
