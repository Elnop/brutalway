import type { Route } from '#src/features/root/RootTypes.ts';

export function routeKey(route: Route<{ id: string }>): string {
  if (route.kind === 'landing') {
    return '';
  }
  return route.kind === 'view' ? route.view.id : route.id;
}

export function missingViewId(route: Route<{ id: string }>): string | null {
  return route.kind === 'unknown' || route.kind === 'unavailable' ? route.id : null;
}
