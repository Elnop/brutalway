import { DOC_SOURCES } from '@/features/docs/configs/DocsConfig.ts';
import type { DocsRoute } from '@/features/docs/DocsTypes.ts';
import { docFilePath } from '@/features/docs/lib/docsUrls.ts';

type SourceSegment = { source: DocsRoute['source']; segment: string };

function decodeOrUndefined(text: string): string | undefined {
  try {
    return decodeURIComponent(text);
  } catch {
    return undefined;
  }
}

function splitSourceKey(rest: string): { sourceKey: string; segment: string } {
  const separator = rest.indexOf('/');
  const [sourceKey, segment] =
    separator === -1 ? [rest, ''] : [rest.slice(0, separator), rest.slice(separator + 1)];
  return { sourceKey, segment: segment.replace(/\/+$/u, '') };
}

function sourcesOfPath(pathname: string) {
  return DOC_SOURCES.filter(
    (source) => pathname === source.route || pathname.startsWith(`${source.route}/`),
  );
}

export function docsRouteSource(pathname: string): SourceSegment | undefined {
  const sources = sourcesOfPath(pathname);
  const decoded = decodeOrUndefined(pathname.slice(sources[0]?.route.length ?? 0));
  if (decoded === undefined) return undefined;
  const { sourceKey, segment } = splitSourceKey(decoded.replace(/^\/+/u, ''));
  const source =
    sourceKey === '' ? sources[0] : sources.find((candidate) => candidate.key === sourceKey);
  return source === undefined ? undefined : { source, segment };
}

export function requestedDocPath({ source, segment }: SourceSegment): string {
  return segment === '' ? (source.files[0] ?? '') : docFilePath(source, segment);
}
