import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

export function stubSourceFs(files: Record<string, string>, root = ''): SourceFs {
  return {
    root,
    paths: Object.keys(files),
    read: (path) => Promise.resolve(files[path] ?? null),
  };
}
