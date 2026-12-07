import type { MissingRoute, Route } from '#src/features/root/RootTypes.ts';

type IdRoute = Route<{ id: string }>;

export function isMissing(route: IdRoute): route is MissingRoute {
  return route.kind === 'unknown' || route.kind === 'unavailable';
}

export function rememberedMissing(
  route: IdRoute,
  previous: MissingRoute | null,
): MissingRoute | null {
  if (isMissing(route)) {
    const same = previous?.kind === route.kind && previous.id === route.id;
    return same ? previous : route;
  }
  return route.kind === 'landing' ? previous : null;
}

export function shownRoute(route: IdRoute, remembered: MissingRoute | null): IdRoute {
  return route.kind === 'landing' && remembered !== null ? remembered : route;
}
