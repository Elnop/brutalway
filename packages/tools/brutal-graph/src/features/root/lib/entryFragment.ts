import type { EntryPoint } from '#src/features/root/RootTypes.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';

export function entryFragment(entry: EntryPoint): string {
  const record = Object.fromEntries(
    Object.entries(entry.state).map(([key, value]) => [key, [value]]),
  );
  return formatFragment(entry.view, record);
}
