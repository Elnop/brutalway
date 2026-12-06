import { RESOLUTION_EXTENSIONS } from '#src/features/analysis/configs/ResolutionConfig.ts';
import { extensionOf } from '#src/features/analysis/lib/extensionOf.ts';
import { findFile } from '#src/features/analysis/lib/findFile.ts';
import { IGNORED_FOLDERS } from '#src/shared/source-fs/IgnoreConfig.ts';
import type { Resolution } from '#src/features/analysis/types/ResolutionTypes.ts';

function isAsset(files: Set<string>, path: string): boolean {
  return (
    files.has(path) &&
    !RESOLUTION_EXTENSIONS.includes(extensionOf(path)) &&
    !path.split('/').some((segment) => IGNORED_FOLDERS.includes(segment))
  );
}

export function resolvePath(files: Set<string>, base: string | null): Resolution {
  const path = findFile(files, base);
  if (path !== undefined) {
    return { kind: 'file', path };
  }
  return base !== null && isAsset(files, base)
    ? { kind: 'asset', path: base }
    : { kind: 'unresolved' };
}
