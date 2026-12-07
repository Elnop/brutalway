import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import { resolveImport } from '#src/features/analysis/lib/resolveImport.ts';
import type { ImportRequest } from '#src/features/analysis/types/ImportsTypes.ts';
import type { ImportContext } from '#src/features/analysis/types/ResolutionTypes.ts';
import { fixtureImportContext } from '#test/support/lib/fixtureImportContext.ts';
import { stubImportContext } from '#test/support/lib/stubImportContext.ts';

const MAIN = 'apps/web/src/main.tsx';

function staticImport(specifier: string): ImportRequest {
  return { specifier, kind: 'static' };
}

describe('resolveImport', () => {
  let context: ImportContext;

  before(async () => {
    context = await fixtureImportContext();
  });

  it('resolves the tsconfig alias @/ui/Button.tsx', () => {
    assert.deepEqual(resolveImport(context, MAIN, staticImport('@/ui/Button.tsx')), {
      kind: 'file',
      path: 'apps/web/src/ui/Button.tsx',
    });
  });

  it('resolves the internal package @acme/core to its sources', () => {
    assert.deepEqual(resolveImport(context, MAIN, staticImport('@acme/core')), {
      kind: 'file',
      path: 'libs/core/src/index.ts',
    });
  });

  it('resolves the subpath @acme/core/math through exports', () => {
    assert.deepEqual(resolveImport(context, MAIN, staticImport('@acme/core/math')), {
      kind: 'file',
      path: 'libs/core/src/math.ts',
    });
  });

  it('classifies react as external', () => {
    assert.deepEqual(resolveImport(context, MAIN, staticImport('react')), {
      kind: 'external',
      name: 'react',
    });
  });

  it('classifies ./missing as unresolved', () => {
    assert.deepEqual(resolveImport(context, MAIN, staticImport('./missing')), {
      kind: 'unresolved',
    });
  });

  it('resolves ./styles/app.css to the stylesheet', () => {
    assert.deepEqual(resolveImport(context, MAIN, { specifier: './styles/app.css', kind: 'css' }), {
      kind: 'file',
      path: 'apps/web/src/styles/app.css',
    });
  });

  it('classifies a path escaping the root as unresolved', () => {
    for (const specifier of ['../../../../outside', '../../../../outside.ts', '/etc/passwd']) {
      assert.deepEqual(resolveImport(context, MAIN, staticImport(specifier)), {
        kind: 'unresolved',
      });
    }
  });

  it('resolves a bare css @import relative to the stylesheet first', () => {
    assert.deepEqual(
      resolveImport(context, 'apps/web/src/styles/app.css', { specifier: 'base.css', kind: 'css' }),
      { kind: 'file', path: 'apps/web/src/styles/base.css' },
    );
  });

  it('keys an unknown scoped subpath by its package name', () => {
    assert.deepEqual(resolveImport(context, MAIN, staticImport('@scope/lib/deep/file.js')), {
      kind: 'external',
      name: '@scope/lib',
    });
  });

  it('resolves a subpath import through the closest package.json', async () => {
    const stub = await stubImportContext({
      'package.json': JSON.stringify({ imports: { '#x': './root.ts', '#y': './root.ts' } }),
      'root.ts': '',
      'pkg/package.json': JSON.stringify({ name: 'pkg', imports: { '#x': './near.ts' } }),
      'pkg/near.ts': '',
      'pkg/src/a.ts': '',
    });
    assert.deepEqual(resolveImport(stub, 'pkg/src/a.ts', staticImport('#x')), {
      kind: 'file',
      path: 'pkg/near.ts',
    });
    assert.deepEqual(resolveImport(stub, 'pkg/src/a.ts', staticImport('#y')), {
      kind: 'unresolved',
    });
    assert.deepEqual(resolveImport(stub, 'root.ts', staticImport('#x')), {
      kind: 'file',
      path: 'root.ts',
    });
  });

  it('classifies an unknown subpath import as unresolved, never external', () => {
    assert.deepEqual(resolveImport(context, MAIN, staticImport('#unknown/thing')), {
      kind: 'unresolved',
    });
  });

  it('drops the query before resolving', async () => {
    const stub = await stubImportContext({
      'src/main.ts': '',
      'src/logo.svg': '',
      'src/worker.ts': '',
    });
    assert.deepEqual(resolveImport(stub, 'src/main.ts', staticImport('./logo.svg?url')), {
      kind: 'asset',
      path: 'src/logo.svg',
    });
    assert.deepEqual(resolveImport(stub, 'src/main.ts', staticImport('./worker.ts?worker')), {
      kind: 'file',
      path: 'src/worker.ts',
    });
    assert.deepEqual(resolveImport(stub, 'src/main.ts', staticImport('./gone.svg?raw')), {
      kind: 'unresolved',
    });
  });
});
