import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LEVEL_CHANGES } from '#src/features/stacks/configs/levelChangesConfig.ts';
import { stacks } from '#src/features/stacks/configs/stacksConfig.ts';
import type { FileEdit } from '#src/shared/stack/StackTypes.ts';

const REPOSITORY_ROOT = join(import.meta.dirname, '..', '..', '..', '..', '..', '..', '..');

function replaced(text: string, edit: FileEdit): string {
  assert.ok('replace' in edit, 'a level edit replaces text');
  assert.strictEqual(text.split(edit.replace).length - 1, 1, edit.replace);
  return text.replace(edit.replace, () => edit.with);
}

function editedFile(directory: string, file: string, level: string): string {
  const edits = LEVEL_CHANGES.filter((change) => change.when['level'] === level)
    .flatMap((change) => change.edits ?? [])
    .filter((edit) => edit.file === file);
  const text = readFileSync(join(REPOSITORY_ROOT, directory, file), 'utf8');
  return edits.reduce(replaced, text);
}

describe('the level changes', () => {
  for (const stack of stacks) {
    it(`write the rigorous level and its limits in the ${stack.id} template`, () => {
      const config = editedFile(stack.directory, 'oxlint.config.ts', 'rigorous');
      const docs = editedFile(stack.directory, 'docs/reference/verifications.md', 'rigorous');
      assert.match(config, /typescriptConfig\('rigorous'\)/u);
      assert.match(docs, /a function holds 50 lines at most/u);
      assert.match(docs, /a line holds 120 columns at most/u);
      assert.doesNotMatch(docs, /25 lines|100 columns/u);
    });

    it(`write the permissive level and drop the limits in the ${stack.id} template`, () => {
      const config = editedFile(stack.directory, 'oxlint.config.ts', 'permissive');
      const docs = editedFile(stack.directory, 'docs/reference/verifications.md', 'permissive');
      assert.match(config, /typescriptConfig\('permissive'\)/u);
      assert.doesNotMatch(docs, /a function holds|a line holds|a file holds|a file declares/u);
    });

    it(`leave the brutal ${stack.id} template as it is`, () => {
      assert.strictEqual(
        editedFile(stack.directory, 'oxlint.config.ts', 'brutal'),
        readFileSync(join(REPOSITORY_ROOT, stack.directory, 'oxlint.config.ts'), 'utf8'),
      );
    });

    it(`start the changes of the ${stack.id} stack with them`, () => {
      assert.deepStrictEqual(stack.changes.slice(0, LEVEL_CHANGES.length), LEVEL_CHANGES);
    });
  }
});
