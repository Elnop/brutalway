export function currentHref(): string {
  return typeof window === 'undefined' ? '' : window.location.href;
}
