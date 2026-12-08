import type { FocusOutcome } from '#src/features/app/AppTypes.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';

export function applyOutcome<E>(
  link: LinkBinding,
  dispatch: (event: E) => void,
  outcome: FocusOutcome<E>,
): void {
  if (outcome === null) {
    return;
  }
  if ('jump' in outcome) {
    link.onWrite('push', outcome.jump);
    return;
  }
  dispatch(outcome.event);
}
