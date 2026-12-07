import type { ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

export function sourceKey(source: ComparisonSource): string {
  return JSON.stringify(source);
}
