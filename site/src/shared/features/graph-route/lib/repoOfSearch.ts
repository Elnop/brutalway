export function repoOfSearch(search: string): string {
  return new URLSearchParams(search).get('repo') ?? '';
}
