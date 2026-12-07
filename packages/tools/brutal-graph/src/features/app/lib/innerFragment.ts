import { SOURCE_KEYS } from '#src/shared/graph-format/GraphConfig.ts';
import type { Opening } from '#src/features/app/AppTypes.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';

function withoutSource(record: Record<string, string[]>): Record<string, string[]> {
  return Object.fromEntries(Object.entries(record).filter(([key]) => !SOURCE_KEYS.includes(key)));
}

function namesFolders(record: Record<string, string[]>): boolean {
  return 'open' in record || 'shut' in record;
}

export function innerFragment(fragment: string, opening: Opening | null): string {
  const { view, record } = parseFragment(fragment);
  const kept = withoutSource(record);
  if (opening === null || namesFolders(kept)) {
    return formatFragment(view, kept);
  }
  return formatFragment(view, {
    ...kept,
    ...(opening.expanded.length === 0 ? {} : { open: opening.expanded }),
    ...(opening.collapsed.length === 0 ? {} : { shut: opening.collapsed }),
  });
}
