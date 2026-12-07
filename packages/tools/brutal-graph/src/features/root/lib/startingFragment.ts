export function hasFragment(href: string): boolean {
  return href.includes('#');
}

export function startingFragment(
  href: string,
  hash: string,
  initialFragment: string | undefined,
): string {
  if (hash !== '' || hasFragment(href)) {
    return hash;
  }
  return initialFragment ?? '';
}
