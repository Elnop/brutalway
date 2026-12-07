import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_BUDGET } from '#src/features/app/AppConfig.ts';
import { linkWrite, writtenLink } from '#src/features/app/lib/linkWrite.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(['main.ts', 'src/a.ts'], [['main.ts', 'src/a.ts']]);

describe('linkWrite', () => {
  it('does not write when the fragment is unchanged', () => {
    const last = writtenLink('simple', viewStateOf({ budget: DEFAULT_BUDGET }), GRAPH);
    const decision = linkWrite(
      last,
      'simple',
      viewStateOf({ budget: DEFAULT_BUDGET, query: 'typed', showInfo: true }),
      GRAPH,
    );
    assert.equal(decision.write, null);
    assert.equal(decision.written, last);
  });

  it('pushes a moved selection with its fragment', () => {
    const last = writtenLink('simple', viewStateOf({ budget: DEFAULT_BUDGET }), GRAPH);
    const decision = linkWrite(
      last,
      'simple',
      viewStateOf({ budget: DEFAULT_BUDGET, selected: 'f:1' }),
      GRAPH,
    );
    assert.equal(decision.write, 'push');
    assert.equal(decision.written.fragment, '#simple?sel=src/a.ts');
  });

  it('replaces a settings change', () => {
    const last = writtenLink('simple', viewStateOf({ budget: DEFAULT_BUDGET }), GRAPH);
    const decision = linkWrite(
      last,
      'simple',
      viewStateOf({ budget: DEFAULT_BUDGET, depth: 'all' }),
      GRAPH,
    );
    assert.equal(decision.write, 'replace');
    assert.equal(decision.written.fragment, '#simple?depth=all');
  });
});
