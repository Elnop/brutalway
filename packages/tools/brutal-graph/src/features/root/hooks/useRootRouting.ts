import { useMemo } from 'react';
import { DEFAULT_ENTRY_POINTS, NO_CAPABILITIES } from '#src/features/root/RootConfig.ts';
import type { RootRouting, RoutingScope } from '#src/features/root/components/ComponentTypes.ts';
import { availableViews } from '#src/features/root/lib/availableViews.ts';
import { resolveEntryPoints } from '#src/features/root/lib/resolveEntryPoints.ts';
import { routeOf } from '#src/features/root/lib/routeOf.ts';

export function useRootRouting(scope: RoutingScope): RootRouting {
  const { views, entryPoints = DEFAULT_ENTRY_POINTS, capabilities = NO_CAPABILITIES } = scope;
  const entries = useMemo(
    () => resolveEntryPoints(entryPoints, views, capabilities),
    [entryPoints, views, capabilities],
  );
  const routable = useMemo(() => availableViews(views, capabilities), [views, capabilities]);
  return { route: routeOf(scope.fragment, routable), entries };
}
