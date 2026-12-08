import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const HUB_FOLDERS = 10;
const HUB_LIB_FILES = 30;

const BASE_FILES: Record<string, string> = {
  'main.ts': "import { hub } from './hub/hub.ts';\nexport const main = hub;\n",
  'core/a.ts': "import { b } from './b.ts';\nexport type A = string;\nexport const a = () => b;\n",
  'core/b.ts': "import { c } from './c.ts';\nexport const b = () => c;\n",
  'core/c.ts': "import type { A } from './a.ts';\nexport const c: A = 'c';\n",
  'ui/WidgetController.ts':
    "import { y } from './WidgetPresenterContract.ts';\nexport const x = () => y;\n",
  'ui/WidgetPresenterContract.ts':
    "import { x } from './WidgetController.ts';\nexport const y = () => x;\n",
  'pkg/s.ts': "import { t } from './t.test.ts';\nexport const s = () => t;\n",
  'pkg/t.test.ts': "import { s } from './s.ts';\nexport const t = () => s;\n",
  'hub/hub.ts': 'export const hub = 1;\n',
};

function hubUsers(): Record<string, string> {
  const folders = Array.from({ length: HUB_FOLDERS }, (_, index) => `app/f${index + 1}/use.ts`);
  const lib = Array.from(
    { length: HUB_LIB_FILES },
    (_, index) => `lib/l${String(index + 1).padStart(2, '0')}.ts`,
  );
  const entries = [
    ...folders.map((path): [string, string] => [
      path,
      "import { hub } from '../../hub/hub.ts';\nexport const use = hub;\n",
    ]),
    ...lib.map((path): [string, string] => [
      path,
      "import { hub } from '../hub/hub.ts';\nexport const use = hub;\n",
    ]),
  ];
  return Object.fromEntries(entries);
}

export async function writeFocusRepo(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'brutal-graph-focus-'));
  for (const [path, content] of Object.entries({ ...BASE_FILES, ...hubUsers() })) {
    await mkdir(join(root, dirname(path)), { recursive: true });
    await writeFile(join(root, path), content);
  }
  return root;
}
