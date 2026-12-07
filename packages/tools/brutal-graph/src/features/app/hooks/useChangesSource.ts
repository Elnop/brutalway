import { useMemo } from 'react';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { ParsedSource } from '#src/shared/graph-format/GraphTypes.ts';
import { parseSource } from '#src/shared/graph-format/lib/parseSource.ts';

export function useChangesSource(link: LinkBinding): ParsedSource {
  return useMemo(() => parseSource(parseFragment(link.fragment).record), [link.fragment]);
}
