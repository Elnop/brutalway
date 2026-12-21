import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractCssImports } from '#src/features/analysis/lib/extractCssImports.ts';
import TEXTS from '#test/support/fixtures/extractCssImports.json' with { type: 'json' };

describe('extractCssImports', () => {
	it('reads quoted and url() imports and skips remote ones', () => {
		const code = TEXTS.readsQuotedAndUrlImportsAndCode;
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
