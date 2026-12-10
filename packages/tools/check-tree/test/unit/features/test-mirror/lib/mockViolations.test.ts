import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { mockViolations } from '#src/features/test-mirror/lib/mockViolations.ts';
import type { MirrorScan } from '#src/features/test-mirror/TestMirrorTypes.ts';

function project(files: string[]): string {
  const root = mkdtempSync(join(tmpdir(), 'mocks-'));
  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), '');
  }
  return root;
}

function scanOf(sources: string[], platforms?: readonly string[]): MirrorScan {
  return {
    source: 'src',
    mirror: 'test/unit',
    sources: { files: sources, folders: [] },
    platforms,
  };
}

function check(
  mocks: string[],
  sources: string[],
  packageNames: string[] = [],
  platforms?: readonly string[],
) {
  const base = project(mocks.map((mock) => `test/support/mocks/${mock}`));
  return mockViolations(base, scanOf(sources, platforms), packageNames);
}

describe('mockViolations', () => {
  it('a double at the path of its source passes', () => {
    assert.deepEqual(check(['x/notify.ts'], ['x/notify.ts']), []);
  });

  it('a double without a source is an orphan-mock that says where doubles live', () => {
    const [violation, ...others] = check(['x/notify.ts'], ['x/other.ts']);
    assert.equal(others.length, 0);
    assert.equal(violation?.rule, 'orphan-mock');
    assert.equal(violation?.path, 'test/support/mocks/x/notify.ts');
    assert.match(violation?.message ?? '', /src\/x\/notify/u);
  });

  it('a platform variant counts with its base and its double mirrors it', () => {
    assert.deepEqual(check(['x/Icon.ts'], ['x/Icon.native.tsx']), []);
    assert.deepEqual(check(['x/Icon.native.tsx'], ['x/Icon.native.tsx']), []);
    assert.deepEqual(check(['x/Icon.ts'], ['x/Icon.ts', 'x/Icon.native.ts'], [], ['native']), []);
    assert.equal(check(['x/Icon.web.ts'], ['x/Icon.native.tsx']).length, 1);
  });

  it('paths are compared without extension, so .ts and .tsx doubles match a .tsx module', () => {
    assert.deepEqual(check(['x/Card.ts'], ['x/Card.tsx']), []);
    assert.deepEqual(check(['x/Card.tsx'], ['x/Card.tsx']), []);
    assert.deepEqual(check(['x/messages.ts'], ['x/messages.json']), []);
  });

  it('a double of a package passes when package.json lists it', () => {
    assert.deepEqual(check(['node-packages/expo-haptics.ts'], [], ['expo-haptics']), []);
  });

  it('a double of a package missing from package.json is an orphan-package-mock', () => {
    const [violation, ...others] = check(['node-packages/expo-haptics.ts'], [], ['react']);
    assert.equal(others.length, 0);
    assert.equal(violation?.rule, 'orphan-package-mock');
    assert.equal(violation?.path, 'test/support/mocks/node-packages/expo-haptics.ts');
    assert.match(violation?.message ?? '', /expo-haptics/u);
  });

  it('a scoped package is read as @scope/name', () => {
    assert.deepEqual(
      check(['node-packages/@react-native/net-info.tsx'], [], ['@react-native/net-info']),
      [],
    );
    const [violation] = check(['node-packages/@react-native/net-info.ts'], [], ['net-info']);
    assert.equal(violation?.rule, 'orphan-package-mock');
    assert.match(violation?.message ?? '', /@react-native\/net-info/u);
  });

  it('mocks/packages/x.ts is the double of src/packages/x.ts', () => {
    assert.deepEqual(check(['packages/x.ts'], ['packages/x.ts']), []);
    assert.equal(check(['packages/x.ts'], [], ['x'])[0]?.rule, 'orphan-mock');
  });

  it('node-packages nested deeper than a package path is reported', () => {
    const rules = check(
      ['node-packages/@a/b/c.ts', 'node-packages/lodash/get.ts'],
      [],
      ['@a/b', 'lodash'],
    ).map(({ rule }) => rule);
    assert.deepEqual(rules, ['nested-package-mock', 'nested-package-mock']);
  });

  it('a file directly under node-packages named after a scope is an orphan-package-mock', () => {
    const [violation, ...others] = check(['node-packages/@scope.ts'], [], ['react']);
    assert.equal(others.length, 0);
    assert.equal(violation?.rule, 'orphan-package-mock');
    assert.match(violation?.message ?? '', /scope folder written as a file/u);
    assert.doesNotMatch(violation?.message ?? '', /install/u);
  });

  it('a file that is not .ts or .tsx is not a double, whatever its place', () => {
    const violations = check(
      ['README.md', 'x/data.json', 'node-packages/readme.md', 'node-packages/@a/b.json'],
      ['x/data.ts'],
      ['readme', '@a/b'],
    );
    assert.deepEqual(
      violations.map(({ rule }) => rule),
      ['not-a-double', 'not-a-double', 'not-a-double', 'not-a-double'],
    );
    assert.equal(violations[0]?.path, 'test/support/mocks/README.md');
    assert.match(
      violations[0]?.message ?? '',
      /^test\/support\/mocks\/README\.md is not a double: .* holds \.ts and \.tsx files only$/u,
    );
  });

  it('a scope folder without a file is reported', () => {
    const base = project([]);
    mkdirSync(join(base, 'test/support/mocks/node-packages/@scope'), { recursive: true });
    const violations = mockViolations(base, scanOf([]), []);
    assert.equal(violations.length, 1);
    assert.equal(violations[0]?.rule, 'empty-scope-folder');
    assert.equal(violations[0]?.path, 'test/support/mocks/node-packages/@scope');
  });

  it('the other files of test/support are never examined, and no mocks folder is fine', () => {
    const base = project(['test/support/setup.ts', 'test/support/helpers/render.tsx']);
    assert.deepEqual(mockViolations(base, scanOf([]), []), []);
  });
});
