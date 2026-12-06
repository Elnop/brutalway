export function lastSegment(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}
