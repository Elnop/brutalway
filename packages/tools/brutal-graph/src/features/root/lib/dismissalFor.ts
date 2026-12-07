import type { Dismissal } from '#src/features/root/RootTypes.ts';

export function dismissalFor(current: Dismissal, routeId: string): Dismissal {
  return current.routeId === routeId ? current : { routeId, dismissedId: null };
}
