import type { FitSnapshot, Insets } from '#src/features/app/AppTypes.ts';

function sameInsets(left: Insets, right: Insets): boolean {
  return (
    left.top === right.top &&
    left.bottom === right.bottom &&
    left.left === right.left &&
    left.right === right.right
  );
}

function sameFrame(last: FitSnapshot, next: FitSnapshot): boolean {
  return (
    last.size.w === next.size.w &&
    last.size.h === next.size.h &&
    sameInsets(last.insets, next.insets)
  );
}

export function shouldFit(last: FitSnapshot | null, next: FitSnapshot, manual: boolean): boolean {
  if (next.size.w <= 0 || next.size.h <= 0) {
    return false;
  }
  if (last === null || last.key !== next.key) {
    return true;
  }
  return !manual && !sameFrame(last, next);
}
