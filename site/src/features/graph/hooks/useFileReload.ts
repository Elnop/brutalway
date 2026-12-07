import { useEffect, useState } from 'react';
import type { GraphScreen } from '@/shared/graph-route/GraphRouteTypes.ts';
import { needsFileReload } from '@/features/graph/lib/needsFileReload.ts';
import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';

export function useFileReload(screen: GraphScreen, hasFile: boolean) {
  const reload = needsFileReload(screen, hasFile);
  const [lost, setLost] = useState(false);

  if (reload && !lost) setLost(true);

  useEffect(() => {
    if (reload) window.location.replace(GRAPH_ROUTE);
  }, [reload]);

  return { reload, lost, dismiss: () => setLost(false) };
}
