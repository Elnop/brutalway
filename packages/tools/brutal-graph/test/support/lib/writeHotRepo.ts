import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const HOT_FILES: Record<string, string> = {
  'main.ts': [
    "import { a } from './lib/a.ts';",
    "import { b } from './lib/b.ts';",
    "import { v } from './ui/v.ts';",
    'export const main = [a, b, v];',
    '',
  ].join('\n'),
  'lib/a.ts': 'export const a = 1;\n',
  'lib/b.ts': [
    "import { a } from './a.ts';",
    "import { w } from '../ui/w.ts';",
    'export const b = [a, w];',
    '',
  ].join('\n'),
  'ui/v.ts': [
    "import { a } from '../lib/a.ts';",
    "import { b } from '../lib/b.ts';",
    'export const v = [a, b];',
    '',
  ].join('\n'),
  'ui/w.ts': "import { a } from '../lib/a.ts';\nexport const w = a;\n",
  'app/p.ts': "import { a } from '../lib/a.ts';\nexport const p = a;\n",
};

export async function writeHotRepo(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'brutal-graph-hot-'));
  for (const [path, content] of Object.entries(HOT_FILES)) {
    await mkdir(join(root, dirname(path)), { recursive: true });
    await writeFile(join(root, path), content);
  }
  return root;
}
