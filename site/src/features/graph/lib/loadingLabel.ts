export function loadingLabel(done: number, total: number): string {
  if (total === 0) return 'Fetching repository…';
  return done < total ? 'Downloading files…' : 'Analyzing…';
}

export function fileCount(done: number, total: number): string {
  return total === 0 ? '' : `${done}/${total}`;
}
