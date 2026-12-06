import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';

export function stubSourceFs(files: Record<string, string>, root = ''): SourceFs {
  return {
    root,
    paths: Object.keys(files),
    read: (path) => Promise.resolve(files[path] ?? null),
  };
}
