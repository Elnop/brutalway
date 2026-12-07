import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractCssImports } from '#src/features/analysis/lib/extractCssImports.ts';

describe('extractCssImports', () => {
  it('reads quoted and url() imports and skips remote ones', () => {
    const code = [
      '@import "./base.css";',
      "@import './theme.css';",
      '@import url(./plain.css);',
      '@import url("./quoted.css") screen;',
      '@import "https://example.com/remote.css";',
      '@import url(//cdn.example.com/x.css);',
    ].join('\n');
    assert.deepEqual(
      extractCssImports(code).map(({ specifier, kind }) => ({ specifier, kind })),
      [
        { specifier: './base.css', kind: 'css' },
        { specifier: './theme.css', kind: 'css' },
        { specifier: './plain.css', kind: 'css' },
        { specifier: './quoted.css', kind: 'css' },
      ],
    );
  });

  it('gives the offset of each import rule', () => {
    const code = '@import "./a.css";\n@import "./b.css";';
    assert.deepEqual(
      extractCssImports(code).map((found) => found.offset),
      [0, code.indexOf('@import "./b')],
    );
  });
});
