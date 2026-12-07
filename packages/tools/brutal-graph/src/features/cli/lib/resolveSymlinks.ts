import { isAbsolute, join, dirname } from 'node:path/posix';
import type { TreeEntry } from '#src/features/cli/CliTypes.ts';
import { readBlobs } from '#src/features/cli/lib/readBlobs.ts';

const MAX_HOPS = 10;

function follow(
  targets: Map<string, string>,
  files: Map<string, TreeEntry>,
  path: string,
  hops = 0,
): TreeEntry | null {
  const file = files.get(path);
  const target = targets.get(path);
  if (file !== undefined || target === undefined || hops > MAX_HOPS) {
    return file ?? null;
  }
  return target.startsWith('..') ? null : follow(targets, files, target, hops + 1);
}

function targetOf(link: TreeEntry, text: string): string | null {
  return text === '' || isAbsolute(text) ? null : join(dirname(link.path), text);
}

export async function resolveSymlinks(root: string, entries: TreeEntry[]): Promise<TreeEntry[]> {
  const links = entries.filter((entry) => entry.symlink);
  const texts = await readBlobs(root, [...new Set(links.map((link) => link.oid))]);
  const files = new Map(entries.filter((e) => !e.symlink).map((e) => [e.path, e] as const));
  const targets = new Map(
    links.flatMap((link) => {
      const target = targetOf(link, texts.get(link.oid) ?? '');
      return target === null ? [] : [[link.path, target] as const];
    }),
  );
  const resolved = links.flatMap((link) => {
    const final = follow(targets, files, link.path);
    return final === null ? [] : [{ path: link.path, oid: final.oid, symlink: false }];
  });
  return [...files.values(), ...resolved];
}
