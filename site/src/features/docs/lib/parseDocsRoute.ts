import type { DocsRoute } from '@/features/docs/DocsTypes.ts';
import { docsRouteSource, requestedDocPath } from '@/features/docs/lib/docsRouteSource.ts';

function sectionOf(hash: string): string {
  const raw = hash.replace(/^#/u, '');
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function parseDocsRoute(pathname: string, hash: string): DocsRoute | undefined {
  const found = docsRouteSource(pathname);
  if (found === undefined) return undefined;
  const requested = requestedDocPath(found);
  const page = { source: found.source, path: found.source.moved?.[requested] ?? requested };
  const section = sectionOf(hash);
  return section === '' ? page : { ...page, section };
}
