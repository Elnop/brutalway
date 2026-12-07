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
      {
        view: 'simple',
        state: viewStateOf({ budget: DEFAULT_BUDGET, query: 'typed', showInfo: true }),
        graph: GRAPH,
      },
      null,
    );
    assert.equal(decision.write, null);
    assert.equal(decision.written, last);
  });

  it('pushes a moved selection with its fragment', () => {
    const last = writtenLink('simple', viewStateOf({ budget: DEFAULT_BUDGET }), GRAPH);
    const decision = linkWrite(
      last,
      {
        view: 'simple',
        state: viewStateOf({ budget: DEFAULT_BUDGET, selected: 'f:1' }),
        graph: GRAPH,
      },
      null,
    );
    assert.equal(decision.write, 'push');
    assert.equal(decision.written.fragment, '#simple?sel=src/a.ts');
  });

  it('replaces a settings change', () => {
    const last = writtenLink('simple', viewStateOf({ budget: DEFAULT_BUDGET }), GRAPH);
    const decision = linkWrite(
      last,
      {
        view: 'simple',
        state: viewStateOf({ budget: DEFAULT_BUDGET, depth: 'all' }),
        graph: GRAPH,
      },
      null,
    );
    assert.equal(decision.write, 'replace');
    assert.equal(decision.written.fragment, '#simple?depth=all');
  });

  it('does not write while the applied link has not reached the state', () => {
    const last = writtenLink(
      'simple',
      viewStateOf({ budget: DEFAULT_BUDGET, selected: 'f:1' }),
      GRAPH,
    );
    const stale = viewStateOf({ budget: DEFAULT_BUDGET });
    const decision = linkWrite(last, { view: 'simple', state: stale, graph: GRAPH }, stale);
    assert.equal(decision.write, null);
    assert.equal(decision.written, last);
  });

  it('writes once the state is no longer the one the link was applied over', () => {
    const last = writtenLink('simple', viewStateOf({ budget: DEFAULT_BUDGET }), GRAPH);
    const stale = viewStateOf({ budget: DEFAULT_BUDGET });
    const next = viewStateOf({ budget: DEFAULT_BUDGET, selected: 'f:1' });
    const decision = linkWrite(last, { view: 'simple', state: next, graph: GRAPH }, stale);
    assert.equal(decision.write, 'push');
  });
});
