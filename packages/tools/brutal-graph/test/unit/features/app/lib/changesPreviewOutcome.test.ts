import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { changesPreviewOutcome } from '#src/features/app/lib/changesPreviewOutcome.ts';
import type {
  ComparisonLoadOptions,
  ComparisonSource,
} from '#src/shared/graph-format/GraphTypes.ts';
import { comparisonOf } from '#test/support/lib/comparisonOf.ts';

const BASE = { paths: ['a.ts'], edges: [] };

describe('changesPreviewOutcome', () => {
  it('summarises the working tree against HEAD', async () => {
    const calls: Array<{ source: ComparisonSource; options: ComparisonLoadOptions | undefined }> =
      [];
    const signal = new AbortController().signal;
    const outcome = await changesPreviewOutcome((source, options) => {
      calls.push({ source, options });
      return Promise.resolve(comparisonOf(BASE, { paths: ['a.ts', 'b.ts'], edges: [] }));
    }, signal);
    assert.deepEqual(outcome, {
      status: 'ready',
      summary: { added: 1, changed: 0, removed: 0 },
    });
    assert.deepEqual(calls, [{ source: { kind: 'worktree', base: 'HEAD' }, options: { signal } }]);
  });

  it('fails quietly when the comparison cannot be loaded', async () => {
    const outcome = await changesPreviewOutcome(
      () => Promise.reject(new Error('pas un dépôt git')),
      new AbortController().signal,
    );
    assert.deepEqual(outcome, { status: 'failed' });
  });
});
