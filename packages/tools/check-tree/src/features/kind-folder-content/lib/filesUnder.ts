import { existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

export function filesUnder(root: string, base: string): string[] {
  if (!existsSync(root)) return [];
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(base, join(entry.parentPath, entry.name)))
    .toSorted();
}
