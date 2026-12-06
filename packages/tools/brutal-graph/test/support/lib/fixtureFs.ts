import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';

const FIXTURE_ROOT = join(import.meta.dirname, '..', 'fixtures', 'monorepo');

export async function fixtureFs(): Promise<SourceFs> {
  const entries = await readdir(FIXTURE_ROOT, { recursive: true, withFileTypes: true });
  const paths = entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(FIXTURE_ROOT.length + 1))
    .toSorted();
  return {
    root: FIXTURE_ROOT,
    paths,
    read: (path) => readFile(join(FIXTURE_ROOT, path), 'utf8').catch(() => null),
  };
}
