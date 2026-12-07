import type { Opening } from '#src/features/app/AppTypes.ts';
import { explicitFragment } from '#src/features/app/lib/explicitFragment.ts';
import { innerFragment } from '#src/features/app/lib/innerFragment.ts';
import { outerFragment } from '#src/features/app/lib/outerFragment.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

type ChangesScope = { source: ComparisonSource; ignored: string[]; opening: Opening };

export function changesLink(link: LinkBinding, scope: ChangesScope): LinkBinding {
  const { source, ignored, opening } = scope;
  function outerOf(fragment: string): string {
    return outerFragment(explicitFragment(fragment, opening), source);
  }
  return {
    ...link,
    fragment: innerFragment(link.fragment, opening),
    onWrite: (mode, written) => link.onWrite(mode, outerOf(written)),
    onIgnored: (items, cleaned) => link.onIgnored([...ignored, ...items], outerOf(cleaned)),
  };
}
