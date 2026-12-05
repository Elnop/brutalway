const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/iu;

function decoded(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

export function localTarget(
  url: string,
): { path: string; fragment: string | undefined } | undefined {
  if (HAS_SCHEME.test(url) || url.startsWith('//')) return undefined;
  const hashAt = url.indexOf('#');
  const beforeFragment = hashAt === -1 ? url : url.slice(0, hashAt);
  const fragment = hashAt === -1 ? undefined : url.slice(hashAt + 1);
  const path = beforeFragment.split('?')[0] ?? '';
  return { path: decoded(path), fragment };
}
