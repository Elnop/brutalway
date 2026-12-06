export function ancestorsOf(path: string): string[] {
  const parts = path === '' ? [] : path.split('/');
  return parts.map((_, position) => parts.slice(0, position + 1).join('/'));
}
