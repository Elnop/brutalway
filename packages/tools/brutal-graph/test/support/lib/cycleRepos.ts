import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const CYCLIC_FILES: Record<string, string> = {
  'main.ts': "import { x } from './a/x.ts';\nexport const main = x;\n",
  'a/x.ts': "import { y } from './y.ts';\nexport const x = () => y;\n",
  'a/y.ts': "import { x } from './x.ts';\nexport const y = () => x;\n",
  'b/p.ts': "import { q } from './q.ts';\nexport const p = () => q;\n",
  'b/q.ts': "import { p } from './p.ts';\nexport const q = () => p;\n",
  'c/z.ts': 'export const z = 1;\n',
};

const CALM_FILES: Record<string, string> = {
  'main.ts': "import { z } from './c/z.ts';\nexport const main = z;\n",
  'c/z.ts': 'export const z = 1;\n',
};

const BARE_FILES: Record<string, string> = {
  'main.ts': 'export const main = 1;\n',
  'c/z.ts': 'export const z = 1;\n',
};

async function writeRepo(files: Record<string, string>): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'brutal-graph-cycles-'));
  for (const [path, content] of Object.entries(files)) {
    await mkdir(join(root, dirname(path)), { recursive: true });
    await writeFile(join(root, path), content);
  }
  return root;
}

export function writeCyclicRepo(): Promise<string> {
  return writeRepo(CYCLIC_FILES);
}

export function writeCalmRepo(): Promise<string> {
  return writeRepo(CALM_FILES);
}

export function writeBareRepo(): Promise<string> {
  return writeRepo(BARE_FILES);
}
