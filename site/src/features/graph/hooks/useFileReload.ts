import { useEffect, useState } from 'react';
import { nextFileLost } from '@/features/graph/lib/nextFileLost.ts';
import { needsFileReload } from '@/features/graph/lib/needsFileReload.ts';
import type { GraphScreen } from '@/shared/features/graph-route/GraphRouteTypes.ts';
import { navigate } from '@/features/graph/lib/navigate.ts';
import { GRAPH_ROUTE } from '@/shared/features/links/LinksConfig.ts';

export function useFileReload(screen: GraphScreen, hasFile: boolean) {
  const reload = needsFileReload(screen, hasFile);
  const [lost, setLost] = useState(false);
  const expected = nextFileLost({ screen, reload, lost });

  if (expected !== lost) setLost(expected);

  useEffect(() => {
    if (reload) navigate(GRAPH_ROUTE, true);
  }, [reload]);

  return { reload, lost: expected, dismiss: () => setLost(false) };
}
