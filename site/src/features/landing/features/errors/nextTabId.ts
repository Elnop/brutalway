export function nextTabId(ids: string[], currentId: string, key: string): string | undefined {
  const index = ids.indexOf(currentId);
  if (index === -1) return undefined;
  if (key === 'ArrowRight') return ids[(index + 1) % ids.length];
  if (key === 'ArrowLeft') return ids[(index - 1 + ids.length) % ids.length];
  if (key === 'Home') return ids[0];
  if (key === 'End') return ids[ids.length - 1];
  return undefined;
}
