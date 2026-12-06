import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractImports } from '#src/features/analysis/lib/extractImports.ts';

describe('extractImports', () => {
  it('finds static, type, reexport, dynamic and require', () => {
    const code = [
      "import a from './a';",
      "import './side-effect';",
      "import type { T } from './types';",
      "export { x } from './reexported';",
      "export * from './star';",
      "const lazy = import('./lazy');",
      "const legacy = require('./legacy');",
    ].join('\n');
    assert.deepEqual(extractImports('src/main.ts', code), [
      { specifier: './a', kind: 'static' },
      { specifier: './side-effect', kind: 'static' },
      { specifier: './types', kind: 'type' },
      { specifier: './reexported', kind: 'reexport' },
      { specifier: './star', kind: 'reexport' },
      { specifier: './lazy', kind: 'dynamic' },
      { specifier: './legacy', kind: 'require' },
    ]);
  });

  it('finds a require after a 200,000-element array literal', () => {
    const items = Array.from({ length: 200_000 }, (_unused, index) => index).join(',');
    const code = `const big = [${items}];\nconst x = require('./x');`;
    assert.deepEqual(extractImports('src/big.js', code), [{ specifier: './x', kind: 'require' }]);
  });

  it('keeps a mixed type and value import static', () => {
    const code = "import { type A, b } from './mixed';";
    assert.deepEqual(extractImports('src/main.ts', code), [
      { specifier: './mixed', kind: 'static' },
    ]);
  });

  it('reads jsx files', () => {
    const code = "import { b } from './b';\nexport const view = <div />;";
    assert.deepEqual(extractImports('src/view.jsx', code), [{ specifier: './b', kind: 'static' }]);
  });

  it('ignores a dynamic import with a template literal', () => {
    const code = 'const name = "x";\nimport(`./${name}`);\nimport(name);';
    assert.deepEqual(extractImports('src/main.ts', code), []);
  });

  it('returns partial results on a syntax error', () => {
    const code = "import a from './a';\nconst broken = 1 +;\nrequire('./late');";
    const found = extractImports('src/main.ts', code);
    assert.deepEqual(found[0], { specifier: './a', kind: 'static' });
  });
});
