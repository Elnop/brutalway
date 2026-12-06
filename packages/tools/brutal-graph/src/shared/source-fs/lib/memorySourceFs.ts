import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

export function memorySourceFs(root: string, files: Record<string, string>): SourceFs {
  return {
    root,
    paths: Object.keys(files),
    read: (path) => Promise.resolve(files[path] ?? null),
  };
}
