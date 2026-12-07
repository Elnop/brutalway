import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { diffSummary } from '#src/features/cli/lib/diffSummary.ts';
import type { GraphDiff } from '#src/shared/graph-format/GraphTypes.ts';

const REPO = { label: 'demo', url: null, commit: null };

function diff(): GraphDiff {
  return {
    diffFormatVersion: '1.0',
    tool: { name: 'brutal-graph', version: '0.0.0' },
    base: REPO,
    head: REPO,
    files: {
      added: ['b.ts'],
      removed: [],
      kept: 4,
      renamed: [{ from: 'x.ts', to: 'y.ts' }],
      changed: ['a.ts', 'y.ts'],
    },
    edges: { added: [], removed: [{ from: 'a.ts', to: 'b.ts', kind: 'static' }], kept: 7 },
    cycles: { appeared: [{ files: ['a.ts', 'b.ts'] }], disappeared: [] },
    externals: { added: [], removed: [] },
    externalEdges: { added: [], removed: [], kept: 2 },
  };
}

describe('diffSummary', () => {
  it('counts what changed', () => {
    assert.equal(
      diffSummary(diff()),
      [
        'files: +1 -0 (4 kept, 1 renamed, 2 changed)',
        'edges: +0 -1 (7 kept)',
        'cycles: +1 -0',
        'externals: +0 -0',
        'external edges: +0 -0 (2 kept)',
      ].join('\n'),
    );
  });

  it('says when the changed files list was cut', () => {
    const lines = diffSummary(diff(), true).split('\n');
    assert.equal(
      lines.at(-1),
      'note: the changed files list was cut, so renames may be incomplete',
    );
    assert.equal(lines.length, 6);
  });
});
