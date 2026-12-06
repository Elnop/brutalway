import type { FitSnapshot } from '#src/features/app/AppTypes.ts';

function sameSize(last: FitSnapshot, next: FitSnapshot): boolean {
  return last.size.w === next.size.w && last.size.h === next.size.h;
}

export function shouldFit(last: FitSnapshot | null, next: FitSnapshot, manual: boolean): boolean {
  if (next.size.w <= 0 || next.size.h <= 0) {
    return false;
  }
  if (last === null || last.key !== next.key) {
    return true;
  }
  return !manual && !sameSize(last, next);
}
