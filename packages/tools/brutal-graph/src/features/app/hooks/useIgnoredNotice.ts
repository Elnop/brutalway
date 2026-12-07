import { useEffect } from 'react';
import { innerFragment } from '#src/features/app/lib/innerFragment.ts';
import { outerFragment } from '#src/features/app/lib/outerFragment.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { ParsedSource } from '#src/shared/graph-format/GraphTypes.ts';

export function useIgnoredNotice(link: LinkBinding, parsed: ParsedSource): void {
  useEffect(() => {
    if (parsed.ignored.length > 0) {
      const cleaned = outerFragment(innerFragment(link.fragment, null), parsed.source);
      link.onIgnored(parsed.ignored, cleaned);
    }
  }, [link, parsed]);
}
