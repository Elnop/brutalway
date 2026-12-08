import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';

export function withTestsShown(fragment: string): string {
  const { view, record } = parseFragment(fragment);
  return formatFragment(view, { ...record, tests: ['1'] });
}
