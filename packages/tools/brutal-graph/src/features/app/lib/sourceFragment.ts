import { SOURCE_KEYS } from '#src/shared/graph-format/GraphConfig.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';
import type { ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';
import { sourceRecord } from '#src/shared/graph-format/lib/sourceRecord.ts';

const PLACE_KEYS = ['sel', 'selx', 'to', 'cwd', 'open', 'shut'];

export function sourceFragment(fragment: string, source: ComparisonSource): string {
  const { view, record } = parseFragment(fragment);
  const settings = Object.entries(record).filter(
    ([key]) => !SOURCE_KEYS.includes(key) && !PLACE_KEYS.includes(key),
  );
  return formatFragment(view, { ...sourceRecord(source), ...Object.fromEntries(settings) });
}
