import assert from 'node:assert/strict';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { lintFixture } from '#src/lintFixture.ts';

const FIXTURE = join(import.meta.dirname, '..', '..', 'fixtures', 'lint-fixture');

describe('lintFixture', () => {
  it('runs oxlint with the folder config and lists file:line rule per diagnostic, sorted', () => {
    assert.deepEqual(lintFixture(FIXTURE), [
      'first.js:2 eslint(no-debugger)',
      'first.js:3 eslint(no-empty)',
      'second.js:2 eslint(no-debugger)',
    ]);
  });

  it('throws when the folder does not exist', () => {
    assert.throws(() => lintFixture(join(FIXTURE, 'missing')));
  });
});
