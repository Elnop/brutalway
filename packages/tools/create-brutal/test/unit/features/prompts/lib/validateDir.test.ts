import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateDir } from '#src/features/prompts/lib/validateDir.ts';

const root = mkdtempSync(join(tmpdir(), 'validate-dir-'));

describe('validateDir', () => {
	it('asks for a name when there is none', () => {
		assert.strictEqual(validateDir(undefined), 'Give a folder name.');
		assert.strictEqual(validateDir(''), 'Give a folder name.');
	});

	it('refuses a name that is not a valid package name', () => {
		assert.match(validateDir(join(root, 'My App')) ?? '', /lowercase letters/u);
	});

	it('accepts a folder that does not exist yet and an empty one', () => {
		const empty = join(root, 'empty');
		mkdirSync(empty);
		assert.strictEqual(validateDir(join(root, 'fresh')), undefined);
		assert.strictEqual(validateDir(empty), undefined);
	});

	it('refuses a folder with files', () => {
		const full = join(root, 'full');
		mkdirSync(full);
		writeFileSync(join(full, 'a.txt'), '');
		assert.strictEqual(validateDir(full), `${full} is not empty.`);
	});

	it('refuses an existing file with a clear message', () => {
		const file = join(root, 'plain.txt');
		writeFileSync(file, '');
		assert.strictEqual(validateDir(file), `${file} is a file, not a folder.`);
	});
});
