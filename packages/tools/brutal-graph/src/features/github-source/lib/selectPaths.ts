import type { SelectedPaths } from '#src/features/github-source/GithubSourceTypes.ts';
import { MANIFEST_FILE_PATTERN } from '#src/features/github-source/GithubSourceConfig.ts';
import { IGNORED_FOLDERS } from '#src/shared/source-fs/IgnoreConfig.ts';
import { listSourceFiles } from '#src/shared/source-fs/lib/listSourceFiles.ts';
import { memorySourceFs } from '#src/shared/source-fs/lib/memorySourceFs.ts';

function isUnder(path: string, subdir: string | null): boolean {
  return subdir === null || path.startsWith(`${subdir}/`);
}

function isManifest(path: string): boolean {
  const segments = path.split('/');
  const name = segments.at(-1) ?? '';
  return (
    MANIFEST_FILE_PATTERN.test(name) &&
    !segments.slice(0, -1).some((folder) => IGNORED_FOLDERS.includes(folder))
  );
}

export function selectPaths(treePaths: string[], subdir: string | null): SelectedPaths {
  const scoped = treePaths.filter((path) => isUnder(path, subdir));
  const sources = listSourceFiles(
    memorySourceFs('', Object.fromEntries(scoped.map((p) => [p, '']))),
  );
  const manifests = scoped.filter(isManifest);
  return { sources, kept: [...new Set([...sources, ...manifests])] };
}
