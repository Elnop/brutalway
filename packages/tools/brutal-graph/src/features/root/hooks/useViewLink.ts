import { useMemo } from 'react';
import type { FragmentLocation } from '#src/features/root/components/ComponentTypes.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';

type LinkScope = { view: string; location: FragmentLocation; ignore: (items: string[]) => void };

export function useViewLink({ view, location, ignore }: LinkScope): LinkBinding {
  const { fragment, revision, push, replace } = location;
  return useMemo(
    () => ({
      view,
      fragment,
      revision,
      onWrite: (mode, written) => (mode === 'push' ? push(written) : replace(written)),
      onIgnored: (items, cleanedFragment) => {
        ignore(items);
        replace(cleanedFragment);
      },
    }),
    [view, fragment, revision, push, replace, ignore],
  );
}
