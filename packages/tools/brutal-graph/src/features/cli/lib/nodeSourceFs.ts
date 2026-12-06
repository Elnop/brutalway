import { execFile } from 'node:child_process';
import { readdir, readFile, realpath } from 'node:fs/promises';
import { isAbsolute, join, relative, sep } from 'node:path';
import { promisify } from 'node:util';
import { IGNORED_FOLDERS } from '#src/shared/source-fs/IgnoreConfig.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

const run = promisify(execFile);
const MAX_GIT_OUTPUT = 256 * 1024 * 1024;

async function gitPaths(root: string): Promise<string[] | null> {
  try {
    await run('git', ['rev-parse', '--is-inside-work-tree'], { cwd: root });
    const { stdout } = await run(
      'git',
      ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
      { cwd: root, maxBuffer: MAX_GIT_OUTPUT },
    );
    return stdout.split('\0').filter((path) => path !== '');
  } catch {
    return null;
  }
}

async function walkPaths(root: string, folder = ''): Promise<string[]> {
  const entries = await readdir(join(root, folder), { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry): Promise<string[]> => {
      const path = folder === '' ? entry.name : `${folder}/${entry.name}`;
      if (entry.isDirectory()) {
        const skipped = IGNORED_FOLDERS.includes(entry.name) || entry.name === '.git';
        return skipped ? [] : walkPaths(root, path);
      }
      return entry.isFile() ? [path] : [];
    }),
  );
  return nested.flat();
}

async function realPathInside(
  realRoot: string,
  root: string,
  path: string,
): Promise<string | null> {
  const target = await realpath(join(root, path)).catch(() => null);
  if (target === null) {
    return null;
  }
  const fromRoot = relative(realRoot, target);
  const escapes = fromRoot === '..' || fromRoot.startsWith(`..${sep}`) || isAbsolute(fromRoot);
  return escapes ? null : target;
}

export async function nodeSourceFs(root: string): Promise<SourceFs> {
  const realRoot = await realpath(root);
  const listed = (await gitPaths(root)) ?? (await walkPaths(root));
  const inside = await Promise.all(
    listed.map(async (path) => (await realPathInside(realRoot, root, path)) !== null),
  );
  return {
    root,
    paths: listed.filter((_path, index) => inside[index]).toSorted(),
    read: async (path) => {
      const target = await realPathInside(realRoot, root, path);
      return target === null ? null : readFile(target, 'utf8').catch(() => null);
    },
  };
}
