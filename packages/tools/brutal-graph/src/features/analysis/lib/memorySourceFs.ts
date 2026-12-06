import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';

export function memorySourceFs(root: string, files: Record<string, string>): SourceFs {
  return {
    root,
    paths: Object.keys(files),
    read: (path) => Promise.resolve(files[path] ?? null),
  };
}
