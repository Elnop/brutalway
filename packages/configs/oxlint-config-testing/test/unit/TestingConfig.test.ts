import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { lintFixture } from '@brutalway/lint-utils/lintFixture';
import { diagnosedFiles, verdictsOf } from '#test/support/lib/doubleVerdicts.ts';

const FIXTURES = fileURLToPath(new URL('../../fixtures', import.meta.url));
const OXLINT_BIN = fileURLToPath(new URL('bin/oxlint', import.meta.resolve('oxlint/package.json')));
const REPORT = lintFixture(FIXTURES);
const MOCKED = 'testing(mocked-source-uses-double)';
const PARTIAL = 'testing(no-partial-mock)';
const TYPED = 'testing(double-types-its-source)';

function reportOf(file: string): string[] {
  return REPORT.filter((entry) => entry.startsWith(`${file}:`)).map((entry) =>
    entry.slice(file.length + 1),
  );
}

function assertVerdicts(expected: Record<string, string>): void {
  for (const [file, verdict] of Object.entries(expected)) {
    assert.deepEqual(verdictsOf(file), [verdict], file);
  }
}

function lines(rule: string, numbers: number[]): string[] {
  return numbers.map((line) => `${line} ${rule}`);
}

describe('mocked-source-uses-double', () => {
  it('accepts the pinned factory, a mock outside src and an importOriginal toward npm', () => {
    assert.deepEqual(reportOf('test/unit/good.test.ts'), []);
  });

  it('rejects what is not the pinned factory, a non-literal name and each access spelling', () => {
    assert.deepEqual(
      reportOf('test/unit/bad.test.ts'),
      lines(MOCKED, [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25]),
    );
  });

  it('rejects renamed, namespaced, wrapped and indirect spellings of a mock', () => {
    assert.deepEqual(
      reportOf('test/unit/escapes.test.ts'),
      lines(MOCKED, [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 17, 18, 21, 23]),
    );
  });

  it('rejects dynamic loads of a runner, containers, hoisted aliases and non-literal keys', () => {
    assert.deepEqual(
      reportOf('test/unit/escapesBinding.test.ts'),
      [
        ...lines(MOCKED, [2, 3, 4, 4, 5, 5, 6, 7, 8, 9, 9, 10, 13, 14, 15, 16, 18, 19]),
        ...lines(PARTIAL, [20]),
        ...lines(MOCKED, [22, 22]),
      ].toSorted((left, right) => Number.parseInt(left) - Number.parseInt(right)),
    );
  });

  it('rejects a node test context passed on, a non-literal import and global keys', () => {
    assert.deepEqual(
      reportOf('test/unit/escapesContext.test.ts'),
      lines(MOCKED, [3, 5, 6, 7, 8, 9, 10, 10, 11]),
    );
    assert.deepEqual(reportOf('test/unit/escapesDynamic.test.ts'), lines(MOCKED, [2, 3, 4]));
    assert.deepEqual(reportOf('test/unit/escapesGlobals.test.ts'), lines(MOCKED, [2, 5]));
  });

  it('accepts the metadata of a mock function', () => {
    assert.deepEqual(reportOf('test/unit/okMockFunction.test.ts'), []);
  });

  it('rejects a mock object or a mock method exported from a support file', () => {
    assert.deepEqual(reportOf('test/support/exports.ts'), lines(MOCKED, [2, 3]));
  });

  it('accepts a parameter or a local that reuses the name of an alias', () => {
    assert.deepEqual(reportOf('test/unit/shadow.test.ts'), []);
  });

  it('rejects every mock name through brackets and destructuring', () => {
    assert.deepEqual(
      reportOf('test/unit/spelled.test.ts'),
      lines(MOCKED, [4, 5, 6, 7, 8, 9, 13, 14, 15, 16]),
    );
  });

  it('accepts a node:test mock whose exports spread the double of the same path', () => {
    assert.deepEqual(reportOf('test/unit/nodeGood.test.ts'), []);
  });

  it('rejects every other form of mock.module on a src path', () => {
    assert.deepEqual(
      reportOf('test/unit/nodeBad.test.ts'),
      lines(MOCKED, [4, 5, 6, 7, 8, 9, 10, 11, 12]),
    );
  });
});

describe('no-partial-mock', () => {
  it('rejects the five partial-double helpers in every spelling', () => {
    assert.deepEqual(
      reportOf('test/unit/partial.test.ts'),
      lines(PARTIAL, [3, 4, 5, 6, 7, 8, 9, 12]),
    );
  });

  it('rejects renamed, wrapped, bracket and destructured spellings of the helpers', () => {
    assert.deepEqual(
      reportOf('test/unit/escapesPartial.test.ts'),
      lines(PARTIAL, [4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13]),
    );
  });

  it('lets a helper read an npm package and rejects a src/ path or a name it cannot read', () => {
    assert.deepEqual(
      reportOf('test/unit/partialTarget.test.ts'),
      lines(PARTIAL, [10, 11, 12, 13, 14, 16, 17, 18, 19]),
    );
  });

  it('applies to the support files and to the runner setup files at the root', () => {
    assert.deepEqual(reportOf('test/support/setup.ts'), lines(PARTIAL, [2]));
    assert.deepEqual(reportOf('jest.setup.ts'), lines(PARTIAL, [2]));
    assert.deepEqual(reportOf('vitest.setup.ts'), lines(PARTIAL, [2]));
  });

  it('leaves the files outside test/ alone', () => {
    assert.deepEqual(reportOf('src/a/outside.ts'), []);
  });
});

describe('double-types-its-source', () => {
  it('accepts a type import of the counterpart, with or without extension', () => {
    for (const file of ['a/b.ts', 'a/d.ts', 'a/e.tsx', 'a/f.ios.ts']) {
      assert.deepEqual(reportOf(`test/support/mocks/${file}`), [], file);
    }
  });

  it('rejects a missing type import, another path and a value import', () => {
    for (const file of ['a/missing.ts', 'a/wrong.ts', 'a/valueimport.ts', 'a/g.ios.ts']) {
      assert.deepEqual(reportOf(`test/support/mocks/${file}`), lines(TYPED, [1]), file);
    }
  });

  it('wants the double of a package to type-import the package itself', () => {
    assert.deepEqual(reportOf('test/support/mocks/node-packages/expo-haptics.ts'), []);
    assert.deepEqual(reportOf('test/support/mocks/node-packages/@scope/pkg.ts'), []);
    assert.deepEqual(reportOf('test/support/mocks/node-packages/expo-badge.ts'), lines(TYPED, [1]));
    assert.deepEqual(reportOf('test/support/mocks/node-packages/expo-keep.ts'), lines(TYPED, [1]));
  });

  it('accepts typed mocks, satisfies statements, objects, defaults and types', () => {
    const accepted = [
      'okJest',
      'okVitest',
      'okFunctionAfter',
      'okFunctionBefore',
      'okObject',
      'okObjectNoImplementation',
      'okDefault',
      'okSatisfiesConst',
      'okType',
      'okNoImplementation',
      'okNoImplementationVitest',
    ];
    for (const file of accepted) {
      assert.deepEqual(reportOf(`test/support/mocks/typed/${file}.ts`), [], file);
    }
    assert.deepEqual(reportOf('test/support/mocks/node-packages/expo-typed.ts'), []);
  });

  it('rejects an export typed against another name, partially, by a cast or not at all', () => {
    assertVerdicts({
      koOtherName: '4 typedAgainstOtherExport',
      koPartial: '4 wrappedType',
      koCast: '3 castExport',
      koNoSatisfies: '2 untypedExport',
      koSatisfiesPartial: '5 wrappedType',
      koTwoSatisfies: '6 wrappedType',
      koSetter: '2 untypedExport',
      koDefaultUntyped: '2 untypedExport',
      koLocalName: '6 typedAgainstOtherExport',
      koInstantiationOther: '5 typedAgainstOtherExport',
    });
  });

  it('accepts typeof Real.x<T> when the name matches and an inline type specifier', () => {
    for (const file of ['okInstantiation', 'okInlineType']) {
      assert.deepEqual(reportOf(`test/support/mocks/typed/${file}.ts`), [], file);
    }
  });

  it('rejects a mock function with two arguments, no type argument or named runner import', () => {
    assertVerdicts({
      koTwoArguments: '3 tooManyMockArguments',
      koMemberUntyped: '4 untypedMockFunction',
      koTwoTypeArgs: '4 untypedMockFunction',
      koNoImport: '3 runnerNotImported',
      koAlias: '4 runnerNotImported',
      koWrongRunner: '4 runnerNotImported',
      koNamespaceRunner: '3 runnerNotImported',
      koCastRunner: '4 runnerNotImported',
      koNonNullRunner: '4 runnerNotImported',
      koUntypedWrappedRunner: '3 runnerNotImported',
    });
  });

  it('rejects an export list, a re-export, export * and a destructured export', () => {
    assertVerdicts({
      koExportList: '3 forbiddenExportForm',
      koReexport: '2 forbiddenExportForm',
      koExportAll: '2 forbiddenExportForm',
      koDestructured: '2 forbiddenExportForm',
    });
  });

  it('keeps the findings of one file out of the next one linted in the same run', () => {
    const files = diagnosedFiles();
    assert.equal(new Set(files).size, files.length);
    assert.deepEqual(verdictsOf('okJest'), []);
    assert.deepEqual(verdictsOf('koTwoArguments'), ['3 tooManyMockArguments']);
  });

  it('does not examine a file outside test/support/mocks', () => {
    assert.deepEqual(reportOf('test/support/helper.ts'), []);
  });
});

function messagesOf(file: string): string[] {
  const run = spawnSync(
    process.execPath,
    [OXLINT_BIN, '-c', 'oxlint.config.ts', '--format', 'json', file],
    { cwd: FIXTURES, encoding: 'utf8' },
  );
  const report: { diagnostics: { message: string }[] } = JSON.parse(run.stdout);
  return report.diagnostics.map((diagnostic) => diagnostic.message);
}

describe('messages name the runner of the file', () => {
  it('never talks about vitest to a jest file, and offers it require', () => {
    const messages = messagesOf('test/unit/jestRequire.test.ts');
    assert.equal(messages.length, 3);
    assert.doesNotMatch(messages.join('\n'), /vitest|vi\./iu);
    assert.equal(
      messages.filter((message) => message.includes("require('@test-support")).length,
      2,
    );
  });

  it('does not offer require or jest to a vitest file', () => {
    const messages = messagesOf('test/unit/vitestInline.test.ts');
    assert.equal(messages.length, 1);
    assert.doesNotMatch(messages.join('\n'), /require|jest/iu);
  });
});
