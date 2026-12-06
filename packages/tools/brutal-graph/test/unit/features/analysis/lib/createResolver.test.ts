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
  'app/src/test-results': '',
  'app/src/decl.d.ts': '',
  'app/src/both.ts': '',
  'app/src/both.d.ts': '',
  'app/src/pack/index.d.ts': '',
  'app/src/lib/doc.md': '',
  'app/src/lib/theme.css': '',
  'app/src/lib/locales/en.json': '',
  'app/src/build.ts': '',
  'app/src/dist.ts': '',
  'app/src/coverage/index.ts': '',
  'node_modules/pkg/index.js': '',
  'node_modules/pkg/package.json': '',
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

  it('resolves declaration files after the TypeScript sources', async () => {
    assert.deepEqual(await resolve('./decl'), { kind: 'file', path: 'app/src/decl.d.ts' });
    assert.deepEqual(await resolve('./decl.js'), { kind: 'file', path: 'app/src/decl.d.ts' });
    assert.deepEqual(await resolve('./decl.d'), { kind: 'file', path: 'app/src/decl.d.ts' });
    assert.deepEqual(await resolve('./pack'), { kind: 'file', path: 'app/src/pack/index.d.ts' });
    assert.deepEqual(await resolve('./both'), { kind: 'file', path: 'app/src/both.ts' });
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

  it('never resolves into node_modules or outside the root', async () => {
    assert.deepEqual(await resolve('../../node_modules/pkg/index.js'), { kind: 'unresolved' });
    assert.deepEqual(await resolve('../../../outside'), { kind: 'unresolved' });
    assert.deepEqual(await resolve('/app/src/util.ts'), { kind: 'unresolved' });
  });

  it('resolves a file named like an ignored folder, never one inside it', async () => {
    assert.deepEqual(await resolve('./build'), { kind: 'file', path: 'app/src/build.ts' });
    assert.deepEqual(await resolve('./dist.ts'), { kind: 'file', path: 'app/src/dist.ts' });
    assert.deepEqual(await resolve('./coverage'), { kind: 'unresolved' });
  });

  it('classifies an existing non-source file as an asset, else unresolved', async () => {
    assert.deepEqual(await resolve('./data.json'), { kind: 'asset', path: 'app/src/data.json' });
    assert.deepEqual(await resolve('./missing.svg'), { kind: 'unresolved' });
    assert.deepEqual(await resolve('../../node_modules/pkg/package.json'), {
      kind: 'unresolved',
    });
  });

  it('classifies an existing file named like an ignored folder as an asset', async () => {
    assert.deepEqual(await resolve('./test-results'), {
      kind: 'asset',
      path: 'app/src/test-results',
    });
  });

  it('classifies an existing non-source file behind an alias as an asset', async () => {
    assert.deepEqual(await resolve('~/doc.md'), { kind: 'asset', path: 'app/src/lib/doc.md' });
    assert.deepEqual(await resolve('~/locales/en.json'), {
      kind: 'asset',
      path: 'app/src/lib/locales/en.json',
    });
    assert.deepEqual(await resolve('~/theme.css'), { kind: 'file', path: 'app/src/lib/theme.css' });
    assert.deepEqual(await resolve('~/locales/fr.json'), { kind: 'external', name: '~' });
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

  it('tries the paths of every tsconfig variant, the chosen one first', async () => {
    const fs = stubSourceFs({
      'web/tsconfig.app.json': JSON.stringify({
        compilerOptions: { paths: { '@/*': ['./src/*'], '~/*': ['./src/*'] } },
      }),
      'web/tsconfig.test.json': JSON.stringify({
        compilerOptions: { paths: { '@e2e/*': ['./e2e/*'], '~/*': ['./test/*'] } },
      }),
      'web/src/main.ts': '',
      'web/src/shared.ts': '',
      'web/test/only.ts': '',
      'web/test/shared.ts': '',
      'web/e2e/page.ts': '',
    });
    const project: Project = {
      path: 'web',
      name: 'web',
      tsconfigPath: 'web/tsconfig.app.json',
      packageJson: {},
    };
    const resolver = await createResolver(fs, [ROOT, project]);
    const from = 'web/src/main.ts';
    assert.deepEqual(resolver.resolve(from, '@/shared', project), {
      kind: 'file',
      path: 'web/src/shared.ts',
    });
    assert.deepEqual(resolver.resolve(from, '@e2e/page', project), {
      kind: 'file',
      path: 'web/e2e/page.ts',
    });
    assert.deepEqual(resolver.resolve(from, '~/shared', project), {
      kind: 'file',
      path: 'web/src/shared.ts',
    });
    assert.deepEqual(resolver.resolve(from, '~/only', project), {
      kind: 'file',
      path: 'web/test/only.ts',
    });
  });

  it('resolves subpath imports through the imports field of the package', async () => {
    const fs = stubSourceFs({
      'pkg/src/util.ts': '',
      'pkg/src/deep/x.ts': '',
      'pkg/src/built.ts': '',
      'pkg/messages.json': '',
    });
    const project: Project = {
      path: 'pkg',
      name: 'pkg',
      tsconfigPath: null,
      packageJson: {
        imports: {
          '#src/*': './src/*',
          '#x': {
            types: './types/x.d.ts',
            import: { node: './nope.js', default: './src/deep/x.js' },
          },
          '#built': { require: './dist/built.cjs' },
          '#messages': './messages.json',
        },
      },
    };
    const resolver = await createResolver(fs, [ROOT, project]);
    const from = 'pkg/src/util.ts';
    assert.deepEqual(resolver.resolve(from, '#src/util.ts', project), {
      kind: 'file',
      path: 'pkg/src/util.ts',
    });
    assert.deepEqual(resolver.resolve(from, '#src/deep/x.ts', project), {
      kind: 'file',
      path: 'pkg/src/deep/x.ts',
    });
    assert.deepEqual(resolver.resolve(from, '#x', project), {
      kind: 'file',
      path: 'pkg/src/deep/x.ts',
    });
    assert.deepEqual(resolver.resolve(from, '#built', project), {
      kind: 'file',
      path: 'pkg/src/built.ts',
    });
    assert.deepEqual(resolver.resolve(from, '#messages', project), {
      kind: 'asset',
      path: 'pkg/messages.json',
    });
    assert.deepEqual(resolver.resolve(from, '#unknown', project), { kind: 'unresolved' });
  });
});
