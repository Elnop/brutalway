import { IGNORED_FOLDERS } from '#src/shared/source-fs/IgnoreConfig.ts';
import {
  INDEX_NAMES,
  RESOLUTION_EXTENSIONS,
  TYPESCRIPT_SOURCES_OF,
} from '#src/features/analysis/configs/ResolutionConfig.ts';
import { extensionOf } from '#src/features/analysis/lib/extensionOf.ts';
import { joinPath } from '#src/features/analysis/lib/joinPath.ts';

function typescriptSources(base: string): string[] {
  const extension = extensionOf(base);
  const stem = base.slice(0, base.length - extension.length);
  return (TYPESCRIPT_SOURCES_OF[extension] ?? []).map((source) => `${stem}${source}`);
}

function isInsideIgnoredFolder(path: string): boolean {
  return path
    .split('/')
    .slice(0, -1)
    .some((folder) => IGNORED_FOLDERS.includes(folder));
}

export function fileCandidates(base: string): string[] {
  const candidates = [
    base,
    ...typescriptSources(base),
    ...RESOLUTION_EXTENSIONS.map((extension) => `${base}${extension}`),
    ...INDEX_NAMES.flatMap((index) =>
      RESOLUTION_EXTENSIONS.map((extension) => joinPath(base, `${index}${extension}`)),
    ),
  ];
  return candidates.filter(
    (candidate) =>
      RESOLUTION_EXTENSIONS.some((extension) => candidate.endsWith(extension)) &&
      !isInsideIgnoredFolder(candidate),
  );
}
