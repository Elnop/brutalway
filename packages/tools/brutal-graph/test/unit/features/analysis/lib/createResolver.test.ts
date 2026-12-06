import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createResolver } from '#src/features/analysis/lib/createResolver.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import { stubSourceFs } from '#test/support/lib/stubSourceFs.ts';

const ROOT: Project = { path: '', name: null, tsconfigPath: null, packageJson: null };
const APP: Project = {
  path: 'app',
  name: 'app',
  tsconfigPath: 'app/tsconfig.json',
  packageJson: {},
};

const FILES = {
  'app/tsconfig.json': JSON.stringify({
    compilerOptions: {
      baseUrl: './src',
      paths: { '~/*': ['./lib/*', './shared/*'], config: ['./config/main.ts'] },
    },
  }),
  'app/src/main.ts': '',
  'app/src/util.ts': '',
  'app/src/widget/index.tsx': '',
  'app/src/lib/a.ts': '',
  'app/src/shared/b.ts': '',
  'app/src/config/main.ts': '',
  'app/src/data.json': '',
  'node_modules/pkg/index.js': '',
};

async function resolve(specifier: string, from = 'app/src/main.ts', project = APP) {
  const resolver = await createResolver(stubSourceFs(FILES), [ROOT, APP]);
  return resolver.resolve(from, specifier, project);
}

describe('createResolver', () => {
  it('tries the extensions, then index files', async () => {
    assert.deepEqual(await resolve('./util'), { kind: 'file', path: 'app/src/util.ts' });
    assert.deepEqual(await resolve('./widget'), { kind: 'file', path: 'app/src/widget/index.tsx' });
  });

  it('maps a .js specifier to its TypeScript source', async () => {
    assert.deepEqual(await resolve('./util.js'), { kind: 'file', path: 'app/src/util.ts' });
  });

  it('resolves paths with a star against baseUrl, trying each target', async () => {
    assert.deepEqual(await resolve('~/a'), { kind: 'file', path: 'app/src/lib/a.ts' });
    assert.deepEqual(await resolve('~/b'), { kind: 'file', path: 'app/src/shared/b.ts' });
    assert.deepEqual(await resolve('config'), { kind: 'file', path: 'app/src/config/main.ts' });
  });

  it('ignores paths of another project', async () => {
    assert.deepEqual(await resolve('~/a', 'x.ts', ROOT), { kind: 'external', name: '~' });
  });

  it('leaves an unmatched bare specifier external, keyed by package name', async () => {
    assert.deepEqual(await resolve('@scope/pkg/sub'), { kind: 'external', name: '@scope/pkg' });
    assert.deepEqual(await resolve('~/missing'), { kind: 'external', name: '~' });
  });

  it('never resolves into node_modules, outside the root, or to a non-source file', async () => {
    assert.deepEqual(await resolve('../../node_modules/pkg/index.js'), { kind: 'unresolved' });
    assert.deepEqual(await resolve('../../../outside'), { kind: 'unresolved' });
    assert.deepEqual(await resolve('/app/src/util.ts'), { kind: 'unresolved' });
    assert.deepEqual(await resolve('./data.json'), { kind: 'unresolved' });
  });

  it('resolves aliases declared in an extended base config', async () => {
    const fs = stubSourceFs({
      'tsconfig.base.json': JSON.stringify({
        compilerOptions: { paths: { '@shared/*': ['./shared/*'] } },
      }),
      'a/tsconfig.json': JSON.stringify({ extends: '../tsconfig.base.json' }),
      'a/main.ts': '',
      'shared/y.ts': '',
    });
    const project: Project = {
      path: 'a',
      name: 'a',
      tsconfigPath: 'a/tsconfig.json',
      packageJson: {},
    };
    const resolver = await createResolver(fs, [ROOT, project]);
    assert.deepEqual(resolver.resolve('a/main.ts', '@shared/y', project), {
      kind: 'file',
      path: 'shared/y.ts',
    });
  });
});
