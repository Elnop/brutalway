export function repoOfHash(hash: string): string {
  const separator = hash.indexOf('?');
  if (separator === -1) return '';
  return new URLSearchParams(hash.slice(separator + 1)).get('repo') ?? '';
}
