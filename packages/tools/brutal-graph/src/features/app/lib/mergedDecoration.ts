import type { Decoration } from '#src/features/app/AppTypes.ts';

export function mergedDecoration<D extends Decoration>(
  first: D | null,
  second: D | null,
): D | null {
  if (first === null || second === null) {
    return first ?? second;
  }
  return { ...second, ...first, className: `${first.className} ${second.className}` };
}
