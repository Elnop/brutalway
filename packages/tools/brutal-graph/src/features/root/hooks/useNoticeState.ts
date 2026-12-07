import { useCallback, useState } from 'react';
import { useRouteScopedItems } from '#src/features/root/hooks/useRouteScopedItems.ts';

type NoticeState = {
  items: string[];
  set: (items: string[]) => void;
  dismissedId: string | null;
  dismiss: () => void;
};

export function useNoticeState(routeId: string, missingId: string | null): NoticeState {
  const { items, set } = useRouteScopedItems(routeId);
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const dismiss = useCallback(() => {
    set([]);
    setDismissedId(missingId);
  }, [set, missingId]);
  return { items, set, dismissedId, dismiss };
}
