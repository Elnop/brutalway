export function loadingLabel(done: number, total: number): string {
  if (total === 0) return 'Fetching repository…';
  return done < total ? `Downloading ${done}/${total} files…` : 'Analysing…';
}
