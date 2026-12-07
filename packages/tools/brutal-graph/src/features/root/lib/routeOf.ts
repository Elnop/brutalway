import type { Route } from '#src/features/root/RootTypes.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';

export function routeOf<V extends { id: string }>(fragment: string, views: V[]): Route<V> {
  const { view: id } = parseFragment(fragment);
  if (id === '') {
    return { kind: 'landing' };
  }
  const view = views.find((candidate) => candidate.id === id);
  return view === undefined ? { kind: 'unknown', id } : { kind: 'view', view };
}
