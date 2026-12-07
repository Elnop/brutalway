import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import { repositoryPath } from '@/features/docs/lib/githubUrls.ts';

function markdownFilesBelow(directory: string, prefix: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((item) => {
    const path = `${prefix}${item.name}`;
    if (item.isDirectory()) return markdownFilesBelow(join(directory, item.name), `${path}/`);
    return item.name.endsWith('.md') ? [path] : [];
  });
}

export function listFolderDocs(
  rootDir: string,
  source: DocSource,
  isTracked: (repositoryFile: string) => boolean,
): string[] {
  if (source.folder === undefined) return [];
  const folder = join(rootDir, source.directory, source.folder);
  if (!existsSync(folder)) return [];
  return markdownFilesBelow(folder, `${source.folder}/`)
    .filter((path) => isTracked(repositoryPath(source, path)))
    .toSorted();
}
