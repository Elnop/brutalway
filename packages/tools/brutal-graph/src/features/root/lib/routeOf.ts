import type { Capabilities, Route, ViewRef } from '#src/features/root/RootTypes.ts';
import { hasCapabilities } from '#src/features/root/lib/availableViews.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';

export function routeOf<V extends ViewRef>(
  fragment: string,
  views: V[],
  capabilities: Capabilities,
): Route<V> {
  const { view: id } = parseFragment(fragment);
  if (id === '') {
    return { kind: 'landing' };
  }
  const view = views.find((candidate) => candidate.id === id);
  if (view === undefined) {
    return { kind: 'unknown', id };
  }
  return hasCapabilities(view.requires, capabilities)
    ? { kind: 'view', view }
    : { kind: 'unavailable', id };
}
