import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseSource } from '#src/shared/graph-format/lib/parseSource.ts';

describe('parseSource', () => {
  it('reads each kind of source', () => {
    assert.deepEqual(parseSource({ pr: ['12'] }), {
      source: { kind: 'pr', number: 12 },
      ignored: [],
    });
    assert.deepEqual(parseSource({ commit: ['abc1234'] }), {
      source: { kind: 'commit', sha: 'abc1234' },
      ignored: [],
    });
    assert.deepEqual(parseSource({ base: ['main'], head: ['feat/x'] }), {
      source: { kind: 'commits', base: 'main', head: 'feat/x' },
      ignored: [],
    });
    assert.deepEqual(parseSource({ base: ['v1.0.0'] }), {
      source: { kind: 'worktree', base: 'v1.0.0' },
      ignored: [],
    });
  });

  it('falls back to the default source when no key is given', () => {
    assert.deepEqual(parseSource({}), { source: { kind: 'default' }, ignored: [] });
    assert.deepEqual(parseSource({ sel: ['a.ts'] }), { source: { kind: 'default' }, ignored: [] });
  });

  it('ignores a head without a base and a pull request that is not a number', () => {
    assert.deepEqual(parseSource({ head: ['x'] }), {
      source: { kind: 'default' },
      ignored: ['head=x'],
    });
    assert.deepEqual(parseSource({ pr: ['abc'] }), {
      source: { kind: 'default' },
      ignored: ['pr=abc'],
    });
    assert.deepEqual(parseSource({ pr: ['0'] }), {
      source: { kind: 'default' },
      ignored: ['pr=0'],
    });
  });

  it('keeps the first value of a repeated key and lists the others', () => {
    assert.deepEqual(parseSource({ pr: ['1', '2'] }), {
      source: { kind: 'pr', number: 1 },
      ignored: ['pr=2'],
    });
  });

  it('prefers the pull request, then the commit, then the refs', () => {
    assert.deepEqual(parseSource({ pr: ['3'], commit: ['abc'], base: ['main'] }), {
      source: { kind: 'pr', number: 3 },
      ignored: ['base=main', 'commit=abc'],
    });
    assert.deepEqual(parseSource({ commit: ['abc'], base: ['main'], head: ['dev'] }), {
      source: { kind: 'commit', sha: 'abc' },
      ignored: ['base=main', 'head=dev'],
    });
  });

  it('refuses a ref that looks like an option or holds spaces or control characters', () => {
    for (const bad of ['--upload-pack=x', '-n', 'a b', 'a\nb', '', 'a\u0000b', 'x'.repeat(201)]) {
      assert.deepEqual(parseSource({ commit: [bad] }).source, { kind: 'default' }, bad);
      assert.deepEqual(parseSource({ base: [bad] }).source, { kind: 'default' }, bad);
    }
  });
});
