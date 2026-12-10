import type { GraphScreen } from '@/shared/features/graph-route/GraphRouteTypes.ts';
import { repoOfSearch } from '@/shared/features/graph-route/lib/repoOfSearch.ts';

export function graphScreenOfSearch(search: string): GraphScreen {
  if (repoOfSearch(search) !== '') return 'repository';
  return new URLSearchParams(search).has('file') ? 'file' : 'form';
}
