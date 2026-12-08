import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';

export function fragmentOf(view: string, record: FragmentRecord): string {
  return formatFragment(view, record);
}

export function recordOf(fragment: string): FragmentRecord {
  return parseFragment(fragment).record;
}
