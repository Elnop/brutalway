import type { Opening } from '#src/features/app/AppTypes.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';

function sameFolders(written: string[] | undefined, initial: string[]): boolean {
  const left = (written ?? []).toSorted();
  const right = initial.toSorted();
  return left.length === right.length && left.every((folder, index) => folder === right[index]);
}

function isInitial(record: Record<string, string[]>, opening: Opening): boolean {
  return (
    sameFolders(record['open'], opening.expanded) && sameFolders(record['shut'], opening.collapsed)
  );
}

export function explicitFragment(fragment: string, opening: Opening): string {
  const { view, record } = parseFragment(fragment);
  if (!isInitial(record, opening)) {
    return fragment;
  }
  const rest = Object.entries(record).filter(([key]) => key !== 'open' && key !== 'shut');
  return formatFragment(view, Object.fromEntries(rest));
}
