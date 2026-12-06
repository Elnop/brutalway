export function outsideGroup(cwd: string, path: string): string {
  const own = cwd.split('/');
  const parts = path.split('/');
  let shared = 0;
  while (shared < own.length && shared < parts.length - 1 && own[shared] === parts[shared]) {
    shared += 1;
  }
  return parts.slice(0, shared + 1).join('/');
}
