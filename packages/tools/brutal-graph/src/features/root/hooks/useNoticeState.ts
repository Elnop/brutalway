import { useCallback } from 'react';
import { useDismissal } from '#src/features/root/hooks/useDismissal.ts';
import { useRouteScopedItems } from '#src/features/root/hooks/useRouteScopedItems.ts';

type NoticeState = {
  items: string[];
  set: (items: string[]) => void;
  dismissedId: string | null;
  dismiss: () => void;
};

type NoticeScope = { routeId: string; missingId: string | null; onDismiss: () => void };

export function useNoticeState({ routeId, missingId, onDismiss }: NoticeScope): NoticeState {
  const { items, set } = useRouteScopedItems(routeId);
  const { dismissedId, dismissAs } = useDismissal(routeId);
  const dismiss = useCallback(() => {
    set([]);
    dismissAs(missingId);
    onDismiss();
  }, [set, dismissAs, missingId, onDismiss]);
  return { items, set, dismissedId, dismiss };
}
