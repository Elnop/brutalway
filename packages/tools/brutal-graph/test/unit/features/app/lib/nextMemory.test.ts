import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_BUDGET, NO_LAYERS } from '#src/features/app/configs/AppConfig.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import { nextMemory } from '#src/features/app/lib/nextMemory.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(['main.ts', 'src/a.ts'], [['main.ts', 'src/a.ts']]);
const EMPTY_MEMORY = { revision: null, last: null, appliedOver: null };

type Reported = { items: string[]; cleaned: string }[];

function bindingFor(fragment: string, reported: Reported): LinkBinding {
  return {
    view: 'simple',
    fragment,
    revision: 0,
    onWrite: () => assert.fail('no write expected'),
    onIgnored: (items, cleaned) => reported.push({ items, cleaned }),
  };
}

describe('nextMemory', () => {
  it('reports ignored values at mount with the fragment the view would write', () => {
    const reported: Reported = [];
    const state = viewStateOf({ budget: DEFAULT_BUDGET });
    const link = bindingFor('#simple?sel=gone.ts&foo=1', reported);
    nextMemory(EMPTY_MEMORY, link, {
      link,
      graph: GRAPH,
      scope: NO_LAYERS,
      state,
      dispatch: () => assert.fail('no dispatch expected'),
    });
    assert.deepEqual(reported, [{ items: ['sel=gone.ts', 'foo=1'], cleaned: '#simple' }]);
  });

  it('reports nothing for a clean fragment', () => {
    const reported: Reported = [];
    const link = bindingFor('#simple', reported);
    nextMemory(EMPTY_MEMORY, link, {
      link,
      graph: GRAPH,
      scope: NO_LAYERS,
      state: viewStateOf({ budget: DEFAULT_BUDGET }),
      dispatch: () => assert.fail('no dispatch expected'),
    });
    assert.deepEqual(reported, []);
  });
});
