import type { GraphScreen } from '@/shared/graph-route/GraphRouteTypes.ts';
import { repoOfSearch } from '@/shared/graph-route/lib/repoOfSearch.ts';

export function graphScreenOfSearch(search: string): GraphScreen {
  if (repoOfSearch(search) !== '') return 'repository';
  return new URLSearchParams(search).has('file') ? 'file' : 'form';
}
