import { SOURCE_KEYS } from '#src/shared/graph-format/GraphConfig.ts';
import type {
  ComparisonSource,
  ParsedSource,
  SourceRecord,
} from '#src/shared/graph-format/GraphTypes.ts';
import { chosenSource } from '#src/shared/graph-format/lib/chosenSource.ts';
import { usedKeys } from '#src/shared/graph-format/lib/usedKeys.ts';

function leftOver(record: SourceRecord, source: ComparisonSource): string[] {
  const used = usedKeys(source);
  return SOURCE_KEYS.flatMap((key) => {
    const values = record[key] ?? [];
    const skipped = used.includes(key) ? values.slice(1) : values;
    return skipped.map((value) => `${key}=${value}`);
  });
}

export function parseSource(record: SourceRecord): ParsedSource {
  const source = chosenSource(record);
  return { source, ignored: leftOver(record, source) };
}
