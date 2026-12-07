import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { changesSources } from '#src/features/app/lib/changesSources.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';
import { comparisonOf } from '#test/support/lib/comparisonOf.ts';
import { BASE_STATE, HEAD_STATE } from '#test/support/lib/ChangesConfig.ts';

function withCommits(head: string | null): Comparison {
  const comparison = comparisonOf(BASE_STATE, HEAD_STATE);
  return {
    ...comparison,
    base: { ...comparison.base, repo: { ...comparison.base.repo, commit: 'base1' } },
    head: { ...comparison.head, repo: { ...comparison.head.repo, commit: head } },
  };
}

describe('changesSources', () => {
  it('is absent when nothing can read a source', () => {
    const none = changesSources({
      sources: undefined,
      readSource: undefined,
      comparison: withCommits('head1'),
    });
    assert.equal(none, undefined);
  });

  it('asks the host for the revision of each path', async () => {
    const asked: Array<[string, string | undefined]> = [];
    const provider = changesSources({
      sources: {
        read: (path, revision) => {
          asked.push([path, revision]);
          return Promise.resolve('text');
        },
        openUrl: () => null,
      },
      readSource: undefined,
      comparison: withCommits('head1'),
    });
    await provider?.read('a.ts');
    await provider?.read('gone.ts');
    assert.deepEqual(asked, [
      ['a.ts', 'head1'],
      ['gone.ts', 'base1'],
    ]);
  });

  it('reads the working tree when the head has no commit', async () => {
    const asked: Array<string | undefined> = [];
    const provider = changesSources({
      sources: {
        read: (_path, revision) => {
          asked.push(revision);
          return Promise.resolve('text');
        },
        openUrl: () => null,
      },
      readSource: undefined,
      comparison: withCommits(null),
    });
    await provider?.read('a.ts');
    assert.deepEqual(asked, [undefined]);
  });

  it('prefers readSource of the capabilities when there is a revision', async () => {
    const provider = changesSources({
      sources: undefined,
      readSource: (revision, path) => Promise.resolve(`${revision}:${path}`),
      comparison: withCommits('head1'),
    });
    assert.equal(await provider?.read('a.ts'), 'head1:a.ts');
    assert.equal(await provider?.read('gone.ts'), 'base1:gone.ts');
  });
});
