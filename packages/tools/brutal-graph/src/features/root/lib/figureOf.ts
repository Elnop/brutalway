import type { Figure } from '#src/features/root/RootTypes.ts';

export function figureOf(count: number, one: string, many: string): Figure {
  return { label: count > 1 ? many : one, value: String(count) };
}
