import type { ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';
import { sourceRecord } from '#src/shared/graph-format/lib/sourceRecord.ts';

export function comparisonQuery(source: ComparisonSource): string {
  const pairs = Object.entries(sourceRecord(source)).flatMap(([key, values]) =>
    values.map((value): [string, string] => [key, value]),
  );
  return new URLSearchParams(pairs).toString();
}
