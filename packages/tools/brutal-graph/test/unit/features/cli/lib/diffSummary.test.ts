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
    files: { added: ['b.ts'], removed: [], kept: 4, renamed: [{ from: 'x.ts', to: 'y.ts' }] },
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
        'files: +1 -0 (4 kept, 1 renamed)',
        'edges: +0 -1 (7 kept)',
        'cycles: +1 -0',
        'externals: +0 -0',
        'external edges: +0 -0 (2 kept)',
      ].join('\n'),
    );
  });
});
