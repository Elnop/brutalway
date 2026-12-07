import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const PATH_FILES: Record<string, string> = {
  'main.ts': "import './a/one.ts';\nimport './b/two.ts';\nexport const main = 1;\n",
  'a/one.ts': "import { three } from './deep/three.ts';\nexport const one = three;\n",
  'a/deep/three.ts': 'export const three = 3;\n',
  'b/two.ts': "import { three } from '../a/deep/three.ts';\nexport const two = three;\n",
  'z/lonely.ts': "import { main } from '../main.ts';\nexport const lonely = main;\n",
};

export async function writePathRepo(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'brutal-graph-path-'));
  for (const [path, content] of Object.entries(PATH_FILES)) {
    await mkdir(join(root, dirname(path)), { recursive: true });
    await writeFile(join(root, path), content);
  }
  return root;
}
