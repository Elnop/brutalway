import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { testMirrorViolations } from '#src/features/test-mirror/lib/testMirrorViolations.ts';

function project(files: string[], folders: string[] = []): string {
  const root = mkdtempSync(join(tmpdir(), 'mirror-'));
  for (const folder of folders) mkdirSync(join(root, folder), { recursive: true });
  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), '');
  }
  return join(root, 'src');
}

function messagesOf(sourceRoot: string, platforms?: readonly string[]): string[] {
  return testMirrorViolations(sourceRoot, platforms).map(({ message }) => message);
}

describe('testMirrorViolations', () => {
  it('a test at the mirrored path of its source passes, and a source needs no test', () => {
    const root = project([
      'src/shared/todos/lib/normalizeTitle.ts',
      'src/shared/todos/lib/todosSelectors.ts',
      'src/features/list/TodoList.tsx',
      'test/unit/shared/todos/lib/normalizeTitle.test.ts',
      'test/unit/features/list/TodoList.test.tsx',
      'test/unit/features/list/__snapshots__/TodoList.test.tsx.snap',
      'test/e2e/todos.spec.ts',
      'test/support/createTestServer.ts',
    ]);
    assert.deepEqual(messagesOf(root), []);
  });

  it('a test under src/ is reported with the path it moves to', () => {
    const root = project(['src/shared/a/lib/a.ts', 'src/shared/a/lib/a.test.ts']);
    assert.deepEqual(testMirrorViolations(root), [
      {
        rule: 'test-in-source',
        path: 'src/shared/a/lib/a.test.ts',
        message:
          'src/shared/a/lib/a.test.ts is a test: move it to test/unit/shared/a/lib/a.test.ts',
        move: { from: 'src/shared/a/lib/a.test.ts', to: 'test/unit/shared/a/lib/a.test.ts' },
      },
    ]);
  });

  it('a test whose source moved is reported with its new path when one folder has it', () => {
    const root = project(['src/b/lib/f.ts', 'src/a/A.tsx', 'test/unit/a/f.test.ts']);
    assert.deepEqual(testMirrorViolations(root), [
      {
        rule: 'orphan-test',
        path: 'test/unit/a/f.test.ts',
        message:
          'test/unit/a/f.test.ts has no source f in src/a: move it to test/unit/b/lib/f.test.ts',
        move: { from: 'test/unit/a/f.test.ts', to: 'test/unit/b/lib/f.test.ts' },
      },
    ]);
  });

  it('a test with no source or with sources in several folders gets no move', () => {
    const root = project([
      'src/a/A.tsx',
      'src/b/f.ts',
      'src/c/f.ts',
      'test/unit/a/f.test.ts',
      'test/unit/a/gone.test.ts',
    ]);
    assert.deepEqual(messagesOf(root), [
      'test/unit/a/f.test.ts has no source f in src/a: move it to the mirror of src/b, src/c',
      'test/unit/a/gone.test.ts has no source gone in src/a: move it or delete it',
    ]);
    assert.equal(
      testMirrorViolations(root).some(({ move }) => move !== undefined),
      false,
    );
  });

  it('a component test may test a .ts source and a test may test a platform variant', () => {
    const root = project([
      'src/a/hooks/useA.ts',
      'src/a/hooks/useB.ts',
      'src/a/Button.native.tsx',
      'src/a/alert.tv.ts',
      'test/unit/a/hooks/useA.test.tsx',
      'test/unit/a/Button.test.tsx',
      'test/unit/a/alert.test.ts',
    ]);
    assert.deepEqual(messagesOf(root), [
      'test/unit/a/alert.test.ts has no source alert in src/a: move it or delete it',
    ]);
    assert.deepEqual(messagesOf(root, ['tv']), [
      'test/unit/a/Button.test.tsx has no source Button in src/a: move it or delete it',
    ]);
  });

  it('a folder of test/unit that src/ lacks is reported once, at its top, with its tests', () => {
    const root = project(['src/a/A.tsx', 'test/unit/gone/deep/x.test.ts']);
    assert.deepEqual(messagesOf(root), [
      'test/unit/gone has no counterpart src/gone: move its tests or delete it',
      'test/unit/gone/deep/x.test.ts has no source x in src/gone/deep: move it or delete it',
    ]);
  });

  it('a non-test file of test/unit and a folder of test/ out of the layout are reported', () => {
    const root = project(
      [
        'src/features/a/A.tsx',
        'test/unit/features/a/helper.ts',
        'test/fixtures/a.json',
        'test/setup.ts',
      ],
      ['test/unit/features'],
    );
    assert.deepEqual(messagesOf(root), [
      'test/fixtures is not a folder of test/, which holds unit/, e2e/, support/ only',
      'test/setup.ts is not a folder of test/, which holds unit/, e2e/, support/ only',
      'test/unit/features/a/helper.ts is not a test: move it into test/support',
    ]);
  });

  it('an empty folder of test/unit is reported', () => {
    const root = project(['src/features/a/A.tsx'], ['test/unit/features/a']);
    assert.deepEqual(messagesOf(root), ['test/unit/features/a is empty: delete it']);
  });

  it('a project without test/ has nothing to report', () => {
    assert.deepEqual(messagesOf(project(['src/features/a/A.tsx'])), []);
  });
});
