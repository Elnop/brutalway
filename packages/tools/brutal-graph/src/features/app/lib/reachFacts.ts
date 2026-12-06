import type { Focus } from '#src/features/app/AppTypes.ts';
import { plural } from '#src/features/app/lib/plural.ts';

export function reachFacts(focus: Focus): Array<[string, string]> {
  const ahead = plural(focus.forwardCount, 'élément', 'éléments');
  const behind = plural(focus.backwardCount, 'élément', 'éléments');
  return [
    [`niveaux en avant ↓ (${ahead})`, String(focus.forward)],
    [`niveaux en arrière ↑ (${behind})`, String(focus.backward)],
  ];
}
