function bare(fragment: string): string {
  return fragment.startsWith('#') ? fragment.slice(1) : fragment;
}

export function sameFragment(left: string, right: string): boolean {
  return bare(left) === bare(right);
}
