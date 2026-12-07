import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ODD_FILES = [
  'ctl\u0001\u000bchars.ts',
  '😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀.ts',
  'café.ts',
];

export async function writeOddNamesRepo(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'brutal-graph-odd-'));
  for (const name of ODD_FILES) {
    await writeFile(join(root, name), 'export const x = 1;\n');
  }
  return root;
}
