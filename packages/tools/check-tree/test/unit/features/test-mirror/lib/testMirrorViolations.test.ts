import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';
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

function byRule(violations: readonly Violation[], rule: string): Violation[] {
  return violations.filter((found) => found.rule === rule);
}

function messagesOf(sourceRoot: string, platforms?: readonly string[]): string[] {
  return testMirrorViolations(sourceRoot, platforms).map(({ message }) => message);
}

const NO_SOURCE_HINT = /a test sits at the path of its source, under test\/unit, move it/u;
const NO_SOURCE_HINT_INTEGRATION = /under test\/integration, move it/u;
const FOLDERS_HEAD =
  ' is not a folder of test/, which holds unit/, integration/, e2e/, support/ only: ';
const TEST_FOLDER_HINT = /unit\/ and integration\/ mirror src\/, e2e\/ holds the end-to-end/u;

describe('testMirrorViolations', () => {
  it('a test at the mirrored path of its source passes, and a source needs no test', () => {
    const root = project([
      'src/shared/features/todos/lib/normalizeTitle.ts',
      'src/shared/features/todos/lib/todosSelectors.ts',
      'src/features/list/TodoList.tsx',
      'test/unit/shared/features/todos/lib/normalizeTitle.test.ts',
      'test/unit/features/list/TodoList.test.tsx',
      'test/unit/features/list/__snapshots__/TodoList.test.tsx.snap',
      'test/e2e/todos.spec.ts',
      'test/support/createTestServer.ts',
    ]);
    assert.deepEqual(messagesOf(root), []);
  });

  it('a test of a domain member follows its source, and without a source it is an orphan', () => {
    const root = project([
      'src/domains/todos/features/list/List.tsx',
      'test/unit/domains/todos/features/list/List.test.tsx',
    ]);
    assert.deepEqual(messagesOf(root), []);
    const orphans = testMirrorViolations(
      project([
        'src/domains/todos/features/list/List.tsx',
        'test/unit/domains/todos/List.test.tsx',
      ]),
    );
    assert.deepEqual(
      orphans.map(({ rule }) => rule),
      ['orphan-test'],
    );
  });

  it('a test under src/ is reported with the path it moves to', () => {
    const root = project(['src/a.ts', 'src/a.test.ts']);
    assert.deepEqual(testMirrorViolations(root), [
      {
        rule: 'test-in-source',
        path: 'src/a.test.ts',
        message:
          'src/a.test.ts is a test: move it to test/unit/a.test.ts, where test/unit mirrors src',
        move: { from: 'src/a.test.ts', to: 'test/unit/a.test.ts' },
      },
    ]);
  });

  it('a test may have a JSON source at the mirrored path', () => {
    const root = project(['src/a/messages.json', 'test/unit/a/messages.test.ts']);
    assert.deepEqual(messagesOf(root), []);
  });

  it('a test with no JSON or code source of its name is still an orphan', () => {
    const root = project(['src/a/other.json', 'test/unit/a/messages.test.ts']);
    assert.match(
      messagesOf(root).join('\n'),
      /^test\/unit\/a\/messages\.test\.ts has no source named messages in src\/a: /u,
    );
  });

  it('a test whose JSON source moved is reported with the folder that holds it', () => {
    const root = project(['src/b/messages.json', 'src/a/other.ts', 'test/unit/a/messages.test.ts']);
    const [orphan] = testMirrorViolations(root);
    assert.equal(orphan?.rule, 'orphan-test');
    assert.deepEqual(orphan?.move, {
      from: 'test/unit/a/messages.test.ts',
      to: 'test/unit/b/messages.test.ts',
    });
  });

  it('a test whose source moved is reported with its new path when one folder has it', () => {
    const root = project(['src/b/f.ts', 'src/a/A.tsx', 'test/unit/a/f.test.ts']);
    const [orphan, ...others] = testMirrorViolations(root);
    assert.equal(others.length, 0);
    assert.equal(orphan?.rule, 'orphan-test');
    assert.equal(orphan?.path, 'test/unit/a/f.test.ts');
    assert.deepEqual(orphan?.move, { from: 'test/unit/a/f.test.ts', to: 'test/unit/b/f.test.ts' });
    assert.match(
      orphan?.message ?? '',
      /^test\/unit\/a\/f\.test\.ts has no source named f in src\/a: /u,
    );
    assert.match(
      orphan?.message ?? '',
      /src\/b holds one, run git mv test\/unit\/a\/f\.test\.ts /u,
    );
    assert.match(orphan?.message ?? '', /test\/unit\/b\/f\.test\.ts$/u);
  });

  it('a test with no source or with sources in several folders gets no move', () => {
    const root = project([
      'src/a/A.tsx',
      'src/b/f.ts',
      'src/c/f.ts',
      'test/unit/a/f.test.ts',
      'test/unit/a/gone.test.ts',
    ]);
    const [several, gone] = messagesOf(root);
    assert.match(several, /^test\/unit\/a\/f\.test\.ts has no source named f in src\/a: /u);
    assert.match(several, /src\/b, src\/c each hold one, move the test to the mirror of the one/u);
    assert.match(gone, /^test\/unit\/a\/gone\.test\.ts has no source named gone in src\/a: /u);
    assert.match(gone, NO_SOURCE_HINT);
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
    const [alert] = messagesOf(root);
    assert.match(alert, /^test\/unit\/a\/alert\.test\.ts has no source named alert in src\/a: /u);
    assert.match(alert, NO_SOURCE_HINT);
    const [button] = messagesOf(root, ['tv']);
    assert.match(
      button,
      /^test\/unit\/a\/Button\.test\.tsx has no source named Button in src\/a: /u,
    );
    assert.match(button, NO_SOURCE_HINT);
  });

  it('a folder of test/unit that src/ lacks is reported once, at its top, with its tests', () => {
    const root = project(['src/a/A.tsx', 'test/unit/gone/deep/x.test.ts']);
    const [folder, test] = messagesOf(root);
    assert.match(folder, /^test\/unit\/gone has no counterpart src\/gone: move its tests to the /u);
    assert.match(folder, /mirror of their sources, or delete it$/u);
    assert.match(
      test,
      /^test\/unit\/gone\/deep\/x\.test\.ts has no source named x in src\/gone\/deep: /u,
    );
    assert.match(test, NO_SOURCE_HINT);
  });

  it('a non-test file of test/unit and a folder of test/ out of the layout are reported', () => {
    const root = project(
      ['src/a/A.tsx', 'test/unit/a/h.ts', 'test/fixtures/a.json', 'test/setup.ts'],
      ['test/unit/a'],
    );
    const [fixtures, setup, helper] = messagesOf(root);
    assert.ok(fixtures.startsWith(`test/fixtures${FOLDERS_HEAD}`));
    assert.match(fixtures, TEST_FOLDER_HINT);
    assert.ok(setup.startsWith(`test/setup.ts${FOLDERS_HEAD}`));
    assert.match(setup, TEST_FOLDER_HINT);
    assert.match(setup, /support\/ the helpers they share$/u);
    assert.match(helper, /^test\/unit\/a\/h\.ts is not a test: test\/unit only holds the tests /u);
    assert.match(helper, /of src, move it into test\/support$/u);
  });

  it('test/integration mirrors src like test/unit', () => {
    const root = project(
      [
        'src/x/useX.ts',
        'test/integration/x/useX.test.ts',
        'test/integration/y/useY.test.ts',
        'test/integration/foo/bar.ts',
        'src/foo/baz.ts',
      ],
      ['test/integration/empty', 'src/empty'],
    );
    const violations = testMirrorViolations(root);
    assert.deepEqual(
      byRule(violations, 'orphan-test').map(({ path }) => path),
      ['test/integration/y/useY.test.ts'],
    );
    assert.match(byRule(violations, 'orphan-test')[0]?.message ?? '', NO_SOURCE_HINT_INTEGRATION);
    assert.deepEqual(
      byRule(violations, 'empty-folder').map(({ path }) => path),
      ['test/integration/empty'],
    );
    assert.deepEqual(
      byRule(violations, 'not-a-test').map(({ path }) => path),
      ['test/integration/foo/bar.ts'],
    );
  });

  it('a folder of test/ other than the four is reported and lists integration/', () => {
    const [message] = messagesOf(project(['src/a.ts', 'test/other/x.ts']));
    assert.match(
      message ?? '',
      /^test\/other is not a folder of test\/, which holds unit\/, integration\//u,
    );
    assert.match(message ?? '', TEST_FOLDER_HINT);
  });

  it('an empty folder of test/unit is reported', () => {
    const root = project(['src/features/a/A.tsx'], ['test/unit/features/a']);
    assert.deepEqual(messagesOf(root), ['test/unit/features/a is empty: delete it']);
  });

  it('a project without test/ has nothing to report', () => {
    assert.deepEqual(messagesOf(project(['src/features/a/A.tsx'])), []);
  });
});
