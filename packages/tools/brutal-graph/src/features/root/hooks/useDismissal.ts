import { useCallback, useState } from 'react';
import type { Dismissal } from '#src/features/root/RootTypes.ts';
import { dismissalFor } from '#src/features/root/lib/dismissalFor.ts';

type DismissalModel = { dismissedId: string | null; dismissAs: (id: string | null) => void };

export function useDismissal(routeId: string): DismissalModel {
  const [stored, setStored] = useState<Dismissal>({ routeId, dismissedId: null });
  const current = dismissalFor(stored, routeId);
  if (current !== stored) {
    setStored(current);
  }
  const dismissAs = useCallback(
    (id: string | null) => setStored({ routeId, dismissedId: id }),
    [routeId],
  );
  return { dismissedId: current.dismissedId, dismissAs };
}
