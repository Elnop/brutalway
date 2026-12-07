import type { EntryPoint } from '#src/features/root/RootTypes.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';

export function entryFragment(entry: EntryPoint, preferredItems: string | null = null): string {
  const state =
    preferredItems === null || 'items' in entry.state
      ? entry.state
      : { ...entry.state, items: preferredItems };
  const record = Object.fromEntries(Object.entries(state).map(([key, value]) => [key, [value]]));
  return formatFragment(entry.view, record);
}
