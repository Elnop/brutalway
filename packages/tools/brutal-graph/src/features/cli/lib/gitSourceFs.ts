import type { TreeEntry } from '#src/features/cli/CliTypes.ts';
import { parseBlobs } from '#src/features/cli/lib/parseBlobs.ts';
import { parseGitTree } from '#src/features/cli/lib/parseGitTree.ts';
import { runGit } from '#src/features/cli/lib/runGit.ts';
import { IGNORED_FOLDERS, SOURCE_EXTENSIONS } from '#src/shared/source-fs/IgnoreConfig.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

function isReadable(path: string): boolean {
  const folders = path.split('/').slice(0, -1);
  const readable = path.endsWith('.json') || SOURCE_EXTENSIONS.some((e) => path.endsWith(e));
  return readable && !folders.some((folder) => IGNORED_FOLDERS.includes(folder));
}

async function blobsOf(root: string, entries: TreeEntry[]): Promise<Map<string, string>> {
  const readable = entries.filter((entry) => isReadable(entry.path));
  const oids = [...new Set(readable.map((entry) => entry.oid))];
  const output = await runGit({
    cwd: root,
    args: ['cat-file', '--batch'],
    input: oids.map((oid) => `${oid}\n`).join(''),
  });
  return parseBlobs(output, oids);
}

export async function gitSourceFs(root: string, commit: string): Promise<SourceFs> {
  const entries = parseGitTree(await runGit({ cwd: root, args: ['ls-tree', '-r', '-z', commit] }));
  const blobs = await blobsOf(root, entries);
  const oidOf = new Map(entries.map((entry) => [entry.path, entry.oid] as const));
  return {
    root,
    paths: entries.map((entry) => entry.path).toSorted(),
    read: (path) => Promise.resolve(blobs.get(oidOf.get(path) ?? '') ?? null),
  };
}
