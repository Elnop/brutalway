export function currentHash(): string {
  return typeof window === 'undefined' ? '' : window.location.hash;
}
