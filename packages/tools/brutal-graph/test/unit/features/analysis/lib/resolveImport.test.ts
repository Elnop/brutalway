import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import { resolveImport } from '#src/features/analysis/lib/resolveImport.ts';
import type { RawImport } from '#src/features/analysis/types/ImportsTypes.ts';
import type { ImportContext } from '#src/features/analysis/types/ResolutionTypes.ts';
import { fixtureImportContext } from '#test/support/lib/fixtureImportContext.ts';

const MAIN = 'apps/web/src/main.tsx';

function staticImport(specifier: string): RawImport {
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
});
