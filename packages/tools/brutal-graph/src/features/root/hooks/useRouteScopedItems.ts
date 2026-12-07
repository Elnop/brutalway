import { useState } from 'react';

type ScopedItems = { items: string[]; set: (items: string[]) => void };

export function useRouteScopedItems(routeId: string): ScopedItems {
  const [items, set] = useState<string[]>([]);
  const [seenId, setSeenId] = useState(routeId);
  if (seenId !== routeId) {
    setSeenId(routeId);
    set([]);
  }
  return { items, set };
}
