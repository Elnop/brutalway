import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { exactVersionViolations } from '#src/features/exact-versions/lib/exactVersionViolations.ts';
import type {
  IgnoredDependency,
  RepoSettings,
} from '#src/shared/features/repo-settings/RepoSettingsTypes.ts';

const DEFAULT_REPO_SETTINGS: RepoSettings = {
  dependencyTypes: ['dependencies', 'devDependencies'],
  allowedSubfolders: {},
  ignore: [],
};

function check(content: string, dependencyTypes = DEFAULT_REPO_SETTINGS.dependencyTypes) {
  return exactVersionViolations([{ path: 'package.json', content }], {
    ...DEFAULT_REPO_SETTINGS,
    dependencyTypes,
  });
}

describe('exactVersionViolations', () => {
  it('accepts exact versions', () => {
    const content = '{"dependencies":{"a":"1.2.3"},"devDependencies":{"b":"10.0.0"}}';
    assert.deepEqual(check(content), []);
  });

  it('reports every range that is not an exact version in one violation', () => {
    const content = JSON.stringify({
      dependencies: {
        a: '^1.2.3',
        b: '~1.0.0',
        c: 'workspace:*',
        d: '1.2',
        e: '1.2.3-beta.1',
      },
    });
    const [violation, ...rest] = check(content);
    assert.equal(rest.length, 0);
    assert.equal(violation?.rule, 'exact-version');
    assert.equal(violation.path, 'package.json');
    assert.equal(violation.count, 5);
    const lines = violation.message.split('\n');
    assert.equal(lines.length, 5);
    assert.equal(lines[0], 'package.json pins a to "^1.2.3": use an exact version like 1.2.3');
    for (const line of lines) assert.ok(line.endsWith('use an exact version like 1.2.3'));
  });

  it('ignores peerDependencies and optionalDependencies by default', () => {
    const content = '{"peerDependencies":{"a":"^1.0.0"},"optionalDependencies":{"b":"^1.0.0"}}';
    assert.deepEqual(check(content), []);
  });

  it('checks only the configured dependency types', () => {
    const content = '{"dependencies":{"a":"^1.0.0"}}';
    assert.deepEqual(check(content, ['devDependencies']), []);
    const reported = check('{"devDependencies":{"a":"^1.0.0"}}', ['devDependencies']);
    assert.equal(reported.length, 1);
  });

  it('accepts a manifest without dependencies', () => {
    assert.deepEqual(check('{"name":"x"}'), []);
  });

  it('reports a manifest that is not valid JSON', () => {
    assert.deepEqual(check('{ not json'), [
      {
        rule: 'invalid-manifest',
        path: 'package.json',
        message: 'package.json is not valid JSON',
      },
    ]);
  });

  it('skips manifests under node_modules', () => {
    const violations = exactVersionViolations(
      [{ path: 'node_modules/x/package.json', content: '{"dependencies":{"a":"^1.0.0"}}' }],
      DEFAULT_REPO_SETTINGS,
    );
    assert.deepEqual(violations, []);
  });

  describe('ignore', () => {
    const content = '{"dependencies":{"a":"^1.0.0","b":"^2.0.0"}}';
    function checkIgnoring(ignore: IgnoredDependency[]) {
      return exactVersionViolations([{ path: 'package.json', content }], {
        ...DEFAULT_REPO_SETTINGS,
        ignore,
      });
    }

    it('skips one dependency of a manifest', () => {
      const [violation, ...rest] = checkIgnoring([{ path: 'package.json', dependency: 'a' }]);
      assert.equal(rest.length, 0);
      assert.equal(violation?.count, 1);
      assert.match(violation.message, /pins b /u);
      assert.doesNotMatch(violation.message, /pins a /u);
    });

    it('skips every dependency of a manifest', () => {
      assert.deepEqual(checkIgnoring([{ path: 'package.json' }]), []);
    });

    it('keeps an entry for another path from changing anything', () => {
      const [violation] = checkIgnoring([{ path: 'other/package.json' }]);
      assert.equal(violation?.count, 2);
    });
  });
});
