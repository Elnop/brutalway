import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_BUDGET, NO_LAYERS } from '#src/features/app/configs/AppConfig.ts';
import { linkWrite, writtenLink } from '#src/features/app/lib/linkWrite.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(['main.ts', 'src/a.ts'], [['main.ts', 'src/a.ts']]);

describe('linkWrite', () => {
  it('does not write when the fragment is unchanged', () => {
    const last = writtenLink('simple', viewStateOf({ budget: DEFAULT_BUDGET }), GRAPH, NO_LAYERS);
    const decision = linkWrite(
      last,
      {
        view: 'simple',
        state: viewStateOf({ budget: DEFAULT_BUDGET, query: 'typed', showInfo: true }),
        graph: GRAPH,
        scope: NO_LAYERS,
      },
      null,
    );
    assert.equal(decision.write, null);
    assert.equal(decision.written, last);
  });

  it('pushes a moved selection with its fragment', () => {
    const last = writtenLink('simple', viewStateOf({ budget: DEFAULT_BUDGET }), GRAPH, NO_LAYERS);
    const decision = linkWrite(
      last,
      {
        view: 'simple',
        state: viewStateOf({ budget: DEFAULT_BUDGET, selected: 'f:1' }),
        graph: GRAPH,
        scope: NO_LAYERS,
      },
      null,
    );
    assert.equal(decision.write, 'push');
    assert.equal(decision.written.fragment, '#simple?sel=src/a.ts');
  });

  it('replaces a settings change', () => {
    const last = writtenLink('simple', viewStateOf({ budget: DEFAULT_BUDGET }), GRAPH, NO_LAYERS);
    const decision = linkWrite(
      last,
      {
        view: 'simple',
        state: viewStateOf({ budget: DEFAULT_BUDGET, depth: 'all' }),
        graph: GRAPH,
        scope: NO_LAYERS,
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
      NO_LAYERS,
    );
    const stale = viewStateOf({ budget: DEFAULT_BUDGET });
    const decision = linkWrite(
      last,
      { view: 'simple', state: stale, graph: GRAPH, scope: NO_LAYERS },
      stale,
    );
    assert.equal(decision.write, null);
    assert.equal(decision.written, last);
  });

  it('writes once the state is no longer the one the link was applied over', () => {
    const last = writtenLink('simple', viewStateOf({ budget: DEFAULT_BUDGET }), GRAPH, NO_LAYERS);
    const stale = viewStateOf({ budget: DEFAULT_BUDGET });
    const next = viewStateOf({ budget: DEFAULT_BUDGET, selected: 'f:1' });
    const decision = linkWrite(
      last,
      { view: 'simple', state: next, graph: GRAPH, scope: NO_LAYERS },
      stale,
    );
    assert.equal(decision.write, 'push');
  });
});
