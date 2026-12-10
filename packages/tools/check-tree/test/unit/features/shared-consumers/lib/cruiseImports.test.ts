import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { cruiseImports } from '#src/features/shared-consumers/lib/cruiseImports.ts';

const FILES: Record<string, string> = {
  '.dependency-cruiser.cjs': "module.exports = { options: { parser: 'swc' } };",
  'src/a.ts': [
    "import { b } from './b.ts';",
    "import type { T } from './Types.ts';",
    'export const a = [b, {} as T];',
    '',
  ].join('\n'),
  'src/b.ts': 'export const b = 1;\n',
  'src/Types.ts': 'export type T = string;\n',
  'test/integration/a.test.ts': "import { a } from '../../src/a.ts';\nexport const t = a;\n",
};

describe('cruiseImports', () => {
  const original = process.cwd();
  const fixture = mkdtempSync(join(tmpdir(), 'cruise-'));
  for (const [file, content] of Object.entries(FILES)) {
    mkdirSync(dirname(join(fixture, file)), { recursive: true });
    writeFileSync(join(fixture, file), content);
  }

  before(() => process.chdir(fixture));
  after(() => process.chdir(original));

  it('keeps every import, and the runtime ones apart from the type-only ones', async () => {
    const modules = await cruiseImports('src');
    const a = modules.find(({ source }) => source === 'src/a.ts');
    assert.deepEqual(a?.imports.toSorted(), ['src/Types.ts', 'src/b.ts']);
    assert.deepEqual(a?.runtimeImports, ['src/b.ts']);
  });

  it('cruises the extra roots with the main one', async () => {
    const sources = (await cruiseImports('src', ['test/integration'])).map(({ source }) => source);
    assert.ok(sources.includes('test/integration/a.test.ts'));
    const without = (await cruiseImports('src')).map(({ source }) => source);
    assert.equal(without.includes('test/integration/a.test.ts'), false);
  });
});
