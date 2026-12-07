import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_BUDGET } from '#src/features/app/AppConfig.ts';
import type { UrlViewState } from '#src/features/app/AppTypes.ts';
import { simpleCodec } from '#src/features/app/lib/simpleCodec.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(
  ['main.ts', 'src/a.ts', 'src/deep/b.ts', 'lib/c.ts'],
  [['main.ts', 'src/a.ts']],
);

function urlPart(changes: Partial<UrlViewState> = {}): UrlViewState {
  const { cwd, selected, depth, hideTests, hideInactive, expanded, collapsed, budget, layer, ext } =
    viewStateOf({ budget: DEFAULT_BUDGET, ...changes });
  return { cwd, selected, depth, hideTests, hideInactive, expanded, collapsed, budget, layer, ext };
}

const codec = simpleCodec();

describe('simpleCodec', () => {
  it('writes nothing for the default state', () => {
    assert.deepEqual(codec.serialize(urlPart(), GRAPH), {});
  });

  it('round-trips a changed state', () => {
    const state = urlPart({
      selected: 'f:1',
      cwd: 'src',
      depth: 3,
      budget: null,
      hideTests: false,
      expanded: new Set(['src/deep', 'lib']),
    });
    const record = codec.serialize(state, GRAPH);
    assert.deepEqual(record, {
      sel: ['src/a.ts'],
      cwd: ['src'],
      open: ['src/deep', 'lib'],
      depth: ['3'],
      items: ['auto'],
      tests: ['1'],
    });
    assert.deepEqual(codec.parse(record, GRAPH), { state, ignored: [] });
  });

  it('writes the budget only when it differs from the default', () => {
    assert.deepEqual(codec.serialize(urlPart({ budget: 24 }), GRAPH), {});
    assert.deepEqual(codec.serialize(urlPart({ budget: 40 }), GRAPH), { items: ['40'] });
    assert.equal(codec.parse({}, GRAPH).state.budget, DEFAULT_BUDGET);
    assert.equal(codec.parse({ items: ['40'] }, GRAPH).state.budget, 40);
  });

  it('writes a folder selection as its path and never the root', () => {
    assert.deepEqual(codec.serialize(urlPart({ selected: 'd:src' }), GRAPH), {
      sel: ['src'],
    });
    assert.deepEqual(codec.serialize(urlPart({ selected: 'd:' }), GRAPH), {});
    assert.deepEqual(codec.serialize(urlPart({ selected: 'i:x' }), GRAPH), {});
    assert.equal(codec.parse({ sel: ['src'] }, GRAPH).state.selected, 'd:src');
  });

  it('round-trips the layer and the external kinds', () => {
    const state = urlPart({ layer: 'cycles', ext: ['package', 'builtin'] });
    const record = codec.serialize(state, GRAPH);
    assert.deepEqual(record, { layer: ['cycles'], ext: ['package,builtin'] });
    assert.deepEqual(codec.parse(record, GRAPH), { state, ignored: [] });
  });

  it('reads ext=all as every kind', () => {
    assert.deepEqual(codec.parse({ ext: ['all'] }, GRAPH).state.ext, [
      'package',
      'builtin',
      'http',
    ]);
  });

  it('lists the unknown external kinds as ignored', () => {
    const parsed = codec.parse({ ext: ['package,ftp'] }, GRAPH);
    assert.deepEqual(parsed.state.ext, ['package']);
    assert.deepEqual(parsed.ignored, ['ext=ftp']);
  });

  it('skips what does not apply and keeps the defaults', () => {
    const parsed = codec.parse(
      { sel: ['nope.ts'], depth: ['9'], foo: ['1'], cwd: ['gone'], open: ['gone'] },
      GRAPH,
    );
    assert.deepEqual(parsed.state, urlPart());
    assert.deepEqual(parsed.ignored.toSorted(), [
      'cwd=gone',
      'depth=9',
      'foo=1',
      'open=gone',
      'sel=nope.ts',
    ]);
  });

  it('skips an items value that is not a number', () => {
    const parsed = codec.parse({ items: ['many'] }, GRAPH);
    assert.equal(parsed.state.budget, DEFAULT_BUDGET);
    assert.deepEqual(parsed.ignored, ['items=many']);
  });

  it('reads the tests and inactive flags', () => {
    const parsed = codec.parse({ tests: ['1'], inactive: ['1'], shut: ['src'] }, GRAPH);
    assert.equal(parsed.state.hideTests, false);
    assert.equal(parsed.state.hideInactive, true);
    assert.deepEqual(parsed.state.collapsed, new Set(['src']));
    assert.deepEqual(codec.serialize(parsed.state, GRAPH), {
      shut: ['src'],
      tests: ['1'],
      inactive: ['1'],
    });
  });

  it('lists repeated single values as ignored', () => {
    const parsed = codec.parse({ depth: ['3', '1'], layer: [''] }, GRAPH);
    assert.equal(parsed.state.depth, 3);
    assert.deepEqual(parsed.ignored, ['depth=1', 'layer=']);
  });
});
