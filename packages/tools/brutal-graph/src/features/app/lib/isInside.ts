export function isInside(cwd: string, path: string): boolean {
  return cwd === '' || path.startsWith(`${cwd}/`);
}
