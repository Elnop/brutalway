import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractSource } from '#src/features/analysis/lib/extractSource.ts';

function importsOf(path: string, code: string): { specifier: string; kind: string }[] {
  return extractSource(path, code).imports.map(({ specifier, kind }) => ({ specifier, kind }));
}

describe('extractSource', () => {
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
    assert.deepEqual(importsOf('src/main.ts', code), [
      { specifier: './a', kind: 'static' },
      { specifier: './side-effect', kind: 'static' },
      { specifier: './types', kind: 'type' },
      { specifier: './reexported', kind: 'reexport' },
      { specifier: './star', kind: 'reexport' },
      { specifier: './lazy', kind: 'dynamic' },
      { specifier: './legacy', kind: 'require' },
    ]);
  });

  it('gives each import the offset of its specifier in UTF-16 units', () => {
    const code = "const é = 'é';\nimport a from './a';\nconst b = require('./b');";
    const offsets = extractSource('src/main.ts', code).imports.map((found) => found.offset);
    assert.deepEqual(offsets, [code.indexOf("'./a'"), code.indexOf("require('./b')")]);
  });

  it('finds a require after a 200,000-element array literal', () => {
    const items = Array.from({ length: 200_000 }, (_unused, index) => index).join(',');
    const code = `const big = [${items}];\nconst x = require('./x');`;
    assert.deepEqual(importsOf('src/big.js', code), [{ specifier: './x', kind: 'require' }]);
  });

  it('keeps a mixed type and value import static', () => {
    const code = "import { type A, b } from './mixed';";
    assert.deepEqual(importsOf('src/main.ts', code), [{ specifier: './mixed', kind: 'static' }]);
  });

  it('reads jsx files', () => {
    const code = "import { b } from './b';\nexport const view = <div />;";
    assert.deepEqual(importsOf('src/view.jsx', code), [{ specifier: './b', kind: 'static' }]);
  });

  it('ignores a dynamic import with a template literal', () => {
    const code = 'const name = "x";\nimport(`./${name}`);\nimport(name);';
    assert.deepEqual(importsOf('src/main.ts', code), []);
  });

  it('returns partial results on a syntax error', () => {
    const code = "import a from './a';\nconst broken = 1 +;\nrequire('./late');";
    assert.deepEqual(importsOf('src/main.ts', code)[0], { specifier: './a', kind: 'static' });
  });

  it('returns the network calls of the same parse', () => {
    const code = "import axios from 'axios';\nfetch('/api/a');\naxios.get('https://x.dev/b');";
    const { calls } = extractSource('src/api.ts', code);
    assert.deepEqual(
      calls.map((call) => call.target),
      [
        { name: '/api', path: '/api/a', scope: 'same-origin' },
        { name: 'x.dev', path: '/b', scope: 'remote' },
      ],
    );
  });
});
