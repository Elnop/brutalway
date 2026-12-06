import { IGNORED_FOLDERS } from '#src/shared/source-fs/IgnoreConfig.ts';

export function isInsideIgnoredFolder(path: string): boolean {
  return path
    .split('/')
    .slice(0, -1)
    .some((folder) => IGNORED_FOLDERS.includes(folder));
}
