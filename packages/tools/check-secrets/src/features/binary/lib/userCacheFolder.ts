import { join, posix, win32 } from 'node:path';

export function userCacheFolder(
  platform: string,
  env: Readonly<Record<string, string | undefined>>,
  home: string,
): string {
  const suffix = ['brutalway', 'check-secrets'];
  if (platform === 'win32') {
    const base = env['LOCALAPPDATA'];
    const local = base === undefined || base === '' ? win32.join(home, 'AppData', 'Local') : base;
    return win32.join(local, ...suffix);
  }
  if (platform === 'darwin') return posix.join(home, 'Library', 'Caches', ...suffix);
  const xdg = env['XDG_CACHE_HOME'];
  const absoluteXdg = xdg !== undefined && posix.isAbsolute(xdg);
  return posix.join(absoluteXdg ? xdg : join(home, '.cache'), ...suffix);
}
