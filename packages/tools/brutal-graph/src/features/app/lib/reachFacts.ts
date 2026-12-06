import type { Focus } from '#src/features/app/AppTypes.ts';

export function reachFacts(focus: Focus): Array<[string, string]> {
  return [
    ['niveaux en avant ↓', String(focus.forward)],
    ['niveaux en arrière ↑', String(focus.backward)],
  ];
}
