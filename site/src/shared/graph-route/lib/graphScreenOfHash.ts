import type { GraphScreen } from '@/shared/graph-route/GraphRouteTypes.ts';
import { repoOfHash } from '@/shared/graph-route/lib/repoOfHash.ts';

function hasFileParameter(hash: string): boolean {
  const separator = hash.indexOf('?');
  if (separator === -1) return false;
  return new URLSearchParams(hash.slice(separator + 1)).has('file');
}

export function graphScreenOfHash(hash: string): GraphScreen {
  if (repoOfHash(hash) !== '') return 'repository';
  return hasFileParameter(hash) ? 'file' : 'form';
}
