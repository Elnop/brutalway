export function selectedFileOf(selected: string | null): number | null {
  return selected?.startsWith('f:') === true ? Number(selected.slice(2)) : null;
}

export function nextAround(items: number[], selected: string | null): number | undefined {
  const file = selectedFileOf(selected);
  const current = items.findIndex((item) => item === file);
  return current === -1 ? items[0] : items[(current + 1) % items.length];
}
