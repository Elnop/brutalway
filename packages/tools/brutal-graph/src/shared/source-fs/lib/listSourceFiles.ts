import { IGNORED_FOLDERS, SOURCE_EXTENSIONS } from '#src/shared/source-fs/IgnoreConfig.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

function isSourcePath(path: string): boolean {
  const segments = path.split('/');
  const folders = segments.slice(0, -1);
  return (
    SOURCE_EXTENSIONS.some((extension) => path.endsWith(extension)) &&
    !folders.some((folder) => IGNORED_FOLDERS.includes(folder))
  );
}

export function listSourceFiles(fs: SourceFs): string[] {
  return fs.paths.filter(isSourcePath);
}
