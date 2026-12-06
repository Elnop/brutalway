import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readTsconfig } from '#src/features/analysis/lib/readTsconfig.ts';
import { stubSourceFs } from '#test/support/lib/stubSourceFs.ts';

function json(value: unknown): string {
  return JSON.stringify(value);
}

describe('readTsconfig', () => {
  it('resolves paths declared in a parent against the parent folder', async () => {
    const fs = stubSourceFs({
      'tsconfig.base.json': json({ compilerOptions: { paths: { '@shared/*': ['./shared/*'] } } }),
      'a/tsconfig.json': json({ extends: '../tsconfig.base.json' }),
    });
    assert.deepEqual(await readTsconfig(fs, 'a/tsconfig.json'), {
      baseFolder: '',
      paths: { '@shared/*': ['./shared/*'] },
    });
  });

  it('follows an extends without the .json extension', async () => {
    const fs = stubSourceFs({
      'configs/base.json': json({
        compilerOptions: { baseUrl: '../src', paths: { '~/*': ['*'] } },
      }),
      'tsconfig.json': json({ extends: './configs/base' }),
    });
    assert.deepEqual(await readTsconfig(fs, 'tsconfig.json'), {
      baseFolder: 'src',
      paths: { '~/*': ['*'] },
    });
  });

  it('applies an extends array in order, then lets the child override', async () => {
    const fs = stubSourceFs({
      'one.json': json({ compilerOptions: { baseUrl: '.', paths: { '#one/*': ['./one/*'] } } }),
      'two.json': json({ compilerOptions: { paths: { '#two/*': ['./two/*'] } } }),
      'pkg/tsconfig.json': json({ extends: ['../one.json', '../two.json', '@tsconfig/node'] }),
      'own/tsconfig.json': json({
        extends: ['../one.json', '../two.json'],
        compilerOptions: { baseUrl: './src', paths: { '#own/*': ['./*'] } },
      }),
    });
    assert.deepEqual(await readTsconfig(fs, 'pkg/tsconfig.json'), {
      baseFolder: '',
      paths: { '#two/*': ['./two/*'] },
    });
    assert.deepEqual(await readTsconfig(fs, 'own/tsconfig.json'), {
      baseFolder: 'own/src',
      paths: { '#own/*': ['./*'] },
    });
  });

  it('stops on an extends cycle and on a missing parent', async () => {
    const fs = stubSourceFs({
      'a.json': json({ extends: './b.json', compilerOptions: { paths: { a: ['./a.ts'] } } }),
      'b.json': json({ extends: ['./a.json', './missing.json'] }),
    });
    assert.deepEqual(await readTsconfig(fs, 'b.json'), {
      baseFolder: '',
      paths: { a: ['./a.ts'] },
    });
    assert.equal(await readTsconfig(fs, 'none.json'), null);
  });
});
