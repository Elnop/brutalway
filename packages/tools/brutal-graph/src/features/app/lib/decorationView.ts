import type { Decoration } from '#src/features/app/AppTypes.ts';

export function decorationClass(decoration: Decoration | null): string {
  return decoration === null ? '' : ` ${decoration.className}`;
}

export function decorationStyle(decoration: Decoration | null): Record<string, number> {
  return decoration?.intensity === undefined ? {} : { '--bg-intensity': decoration.intensity };
}
