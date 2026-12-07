export function firstState(): Record<string, string> {
  return {
    'package.json': '{"name":"history"}',
    'src/a.ts': "import { b } from './b.ts';\nexport const a = b;\n",
    'src/b.ts': 'export const b = 1;\n',
    'src/old.ts': [
      "import { a } from './a.ts';",
      "import { readFile } from 'node:fs';",
      'export const old = [a, readFile];',
      '',
    ].join('\n'),
    'src/c.ts': "import { d } from './d.ts';\nexport const c = d;\n",
    'src/d.ts': "import { c } from './c.ts';\nexport const d = () => c;\n",
    'src/gone.ts': "import { join } from 'node:path';\nexport const gone = join;\n",
  };
}

export function secondStateChanges(): Record<string, string> {
  return {
    'src/b.ts': "import { a } from './a.ts';\nexport const b = a;\n",
    'src/d.ts': 'export const d = () => 1;\n',
    'src/new.ts': [
      "import { a } from './a.ts';",
      "import React from 'react';",
      'export const n = [a, React];',
      '',
    ].join('\n'),
  };
}
