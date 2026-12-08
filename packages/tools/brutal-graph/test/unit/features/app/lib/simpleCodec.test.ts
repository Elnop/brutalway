import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_BUDGET, NO_LAYERS } from '#src/features/app/configs/AppConfig.ts';
import type { UrlViewState } from '#src/features/app/AppTypes.ts';
import { simpleCodec } from '#src/features/app/lib/simpleCodec.ts';
import { cyclesScope } from '#test/support/lib/cyclesScope.ts';
import { externalGraph } from '#test/support/lib/externalGraph.ts';
import { REACT, UNKNOWN_TARGET } from '#test/support/lib/ExternalsConfig.ts';
import { fakeScope } from '#test/support/lib/fakeLayers.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const SCOPED = { id: 'package:@scope/name', kind: 'package', name: '@scope/name' };

const GRAPH = syntheticGraph(
  ['main.ts', 'src/a.ts', 'src/deep/b.ts', 'lib/c.ts'],
  [['main.ts', 'src/a.ts']],
);

function urlPart(changes: Partial<UrlViewState> = {}): UrlViewState {
  const {
    cwd,
    selected,
    depth,
    hideTests,
    hideInactive,
    expanded,
    collapsed,
    budget,
    layer,
    layerState,
    ext,
    target,
  } = viewStateOf({ budget: DEFAULT_BUDGET, ...changes });
  return {
    cwd,
    selected,
    depth,
    hideTests,
    hideInactive,
    expanded,
    collapsed,
    budget,
    layer,
    layerState,
    ext,
    target,
  };
}

const codec = simpleCodec(NO_LAYERS);
const layered = simpleCodec(fakeScope());

function ignoredOf(record: Record<string, string[]>): string[] {
  return codec.parse(record, GRAPH).ignored;
}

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

  it('round-trips the target of a path next to the selected file', () => {
    const state = urlPart({ selected: 'f:0', target: 'f:2' });
    const record = codec.serialize(state, GRAPH);
    assert.deepEqual(record, { sel: ['main.ts'], to: ['src/deep/b.ts'] });
    assert.deepEqual(codec.parse(record, GRAPH), { state, ignored: [] });
  });

  it('writes no target without a selected file', () => {
    assert.deepEqual(codec.serialize(urlPart({ target: 'f:2' }), GRAPH), {});
    assert.deepEqual(codec.serialize(urlPart({ selected: 'd:src', target: 'f:2' }), GRAPH), {
      sel: ['src'],
    });
  });

  it('ignores a target that is unknown, a folder, the source itself or has no source', () => {
    assert.deepEqual(ignoredOf({ sel: ['main.ts'], to: ['nope.ts'] }), ['to=nope.ts']);
    assert.deepEqual(ignoredOf({ sel: ['main.ts'], to: ['src'] }), ['to=src']);
    assert.deepEqual(ignoredOf({ sel: ['main.ts'], to: ['main.ts'] }), ['to=main.ts']);
    assert.deepEqual(ignoredOf({ to: ['src/a.ts'] }), ['to=src/a.ts']);
    assert.deepEqual(ignoredOf({ sel: ['src'], to: ['src/a.ts'] }), ['to=src/a.ts']);
    assert.equal(codec.parse({ sel: ['main.ts'], to: ['nope.ts'] }, GRAPH).state.target, null);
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
    const state = urlPart({ layer: 'a', ext: ['package', 'builtin'] });
    const record = layered.serialize(state, GRAPH);
    assert.deepEqual(record, { layer: ['a'], ext: ['package,builtin'] });
    assert.deepEqual(layered.parse(record, GRAPH), { state, ignored: [] });
  });

  it('ignores a layer the registry does not know', () => {
    const parsed = codec.parse({ layer: ['x'] }, GRAPH);
    assert.equal(parsed.state.layer, null);
    assert.deepEqual(parsed.ignored, ['layer=x']);
    assert.deepEqual(codec.serialize(urlPart({ layer: 'x' }), GRAPH), {});
    assert.deepEqual(layered.parse({ layer: ['nope'] }, GRAPH).ignored, ['layer=nope']);
  });

  it('ignores a layer the view does not support', () => {
    const other = simpleCodec(fakeScope('other'));
    const parsed = other.parse({ layer: ['a'] }, GRAPH);
    assert.equal(parsed.state.layer, null);
    assert.deepEqual(parsed.ignored, ['layer=a']);
    assert.deepEqual(other.serialize(urlPart({ layer: 'a' }), GRAPH), {});
  });

  it('writes the options of the active layer only and reads them back', () => {
    const active = urlPart({ layer: 'a', layerState: { 'a.only': ['1'], 'b.only': ['1'] } });
    const record = layered.serialize(active, GRAPH);
    assert.deepEqual(record, { layer: ['a'], 'a.only': ['1'] });
    assert.deepEqual(layered.parse(record, GRAPH), {
      state: urlPart({ layer: 'a', layerState: { 'a.only': ['1'] } }),
      ignored: [],
    });
    const inactive = urlPart({ layer: 'b', layerState: { 'a.only': ['1'] } });
    assert.deepEqual(layered.serialize(inactive, GRAPH), { layer: ['b'] });
    assert.deepEqual(layered.serialize(urlPart({ layerState: { 'a.only': ['1'] } }), GRAPH), {});
  });

  it('round-trips the cycles layer and its only-in-cycle option', () => {
    const cycles = simpleCodec(cyclesScope());
    const state = urlPart({ layer: 'cycles', layerState: { 'cycles.only': ['1'] } });
    const record = cycles.serialize(state, GRAPH);
    assert.deepEqual(record, { layer: ['cycles'], 'cycles.only': ['1'] });
    assert.deepEqual(cycles.parse(record, GRAPH), { state, ignored: [] });
    assert.deepEqual(cycles.parse({ layer: ['cycles'] }, GRAPH).state.layerState, {});
  });

  it('round-trips the hotspots layer and its measure', () => {
    const hot = simpleCodec(cyclesScope());
    const state = urlPart({ layer: 'hot', layerState: { 'hot.measure': ['out'] } });
    const record = hot.serialize(state, GRAPH);
    assert.deepEqual(record['layer'], ['hot']);
    assert.deepEqual(record['hot.measure'], ['out']);
    assert.deepEqual(hot.parse(record, GRAPH), { state, ignored: [] });
  });

  it('writes no measure for the default and lists an unknown one as ignored', () => {
    const hot = simpleCodec(cyclesScope());
    const written = hot.serialize(urlPart({ layer: 'hot' }), GRAPH);
    assert.equal('hot.measure' in written, false);
    const parsed = hot.parse({ layer: ['hot'], 'hot.measure': ['most'] }, GRAPH);
    assert.deepEqual(parsed.state.layerState, {});
    assert.deepEqual(parsed.ignored, ['hot.measure=most']);
  });

  it('drops the measure when the layer is off', () => {
    const hot = simpleCodec(cyclesScope());
    const off = urlPart({ layerState: { 'hot.measure': ['out'] } });
    assert.equal('hot.measure' in hot.serialize(off, GRAPH), false);
  });

  it('ignores the options of a layer that is not the active one', () => {
    const parsed = layered.parse({ layer: ['a'], 'b.only': ['1'] }, GRAPH);
    assert.deepEqual(parsed.state.layerState, {});
    assert.deepEqual(parsed.ignored, ['b.only=1']);
    assert.deepEqual(layered.parse({ 'a.only': ['1'] }, GRAPH).ignored, ['a.only=1']);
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

  it('writes every kind as ext=all and keeps the canonical order', () => {
    assert.deepEqual(codec.serialize(urlPart({ ext: ['package', 'builtin', 'http'] }), GRAPH), {
      ext: ['all'],
    });
    assert.deepEqual(codec.serialize(urlPart({ ext: ['http', 'package'] }), GRAPH), {
      ext: ['package,http'],
    });
    assert.deepEqual(codec.parse({ ext: ['http,package'] }, GRAPH).state.ext, ['package', 'http']);
    assert.deepEqual(codec.parse({ ext: ['all'] }, GRAPH).state.ext, [
      'package',
      'builtin',
      'http',
    ]);
  });

  it('reads an empty ext as off', () => {
    assert.deepEqual(codec.parse({ ext: [''] }, GRAPH).state.ext, []);
  });
});

describe('simpleCodec selx', () => {
  const graph = externalGraph(
    ['main.ts', 'src/a.ts'],
    [['main.ts', 'src/a.ts']],
    [REACT, SCOPED, UNKNOWN_TARGET],
    [
      { file: 'main.ts', external: 'package:react' },
      { file: 'src/a.ts', external: 'package:@scope/name' },
      { file: 'src/a.ts', external: 'http:?', kind: 'call' },
    ],
  );
  const kinds = ['package', 'builtin', 'http'];

  it('round-trips the selection of an external', () => {
    const state = urlPart({ selected: 'x:package:@scope/name', ext: kinds });
    const record = codec.serialize(state, graph);
    assert.deepEqual(record, { selx: ['package:@scope/name'], ext: ['all'] });
    assert.deepEqual(codec.parse(record, graph), { state, ignored: [] });
  });

  it('round-trips the unknown network target', () => {
    const state = urlPart({ selected: 'x:http:?', ext: ['http'] });
    const record = codec.serialize(state, graph);
    assert.deepEqual(record, { selx: ['http:?'], ext: ['http'] });
    assert.deepEqual(codec.parse(record, graph).state, state);
  });

  it('never writes sel together with selx', () => {
    assert.equal(
      'sel' in codec.serialize(urlPart({ selected: 'x:package:react', ext: kinds }), graph),
      false,
    );
    assert.equal('selx' in codec.serialize(urlPart({ selected: 'f:0' }), graph), false);
  });

  it('keeps sel and lists selx as ignored when both are given', () => {
    const parsed = codec.parse({ sel: ['main.ts'], selx: ['package:react'], ext: ['all'] }, graph);
    assert.equal(parsed.state.selected, 'f:0');
    assert.deepEqual(parsed.ignored, ['selx=package:react']);
  });

  it('uses selx when sel does not apply', () => {
    const parsed = codec.parse({ sel: ['gone.ts'], selx: ['package:react'], ext: ['all'] }, graph);
    assert.equal(parsed.state.selected, 'x:package:react');
    assert.deepEqual(parsed.ignored, ['sel=gone.ts']);
  });

  it('ignores an external that does not exist or whose kind is not shown', () => {
    assert.deepEqual(codec.parse({ selx: ['package:nope'], ext: ['all'] }, graph), {
      state: urlPart({ ext: ['package', 'builtin', 'http'] }),
      ignored: ['selx=package:nope'],
    });
    const hidden = codec.parse({ selx: ['package:react'], ext: ['http'] }, graph);
    assert.equal(hidden.state.selected, null);
    assert.deepEqual(hidden.ignored, ['selx=package:react']);
    assert.deepEqual(codec.parse({ selx: ['package:react'] }, graph).ignored, [
      'selx=package:react',
    ]);
  });

  it('lists a second selx as ignored', () => {
    const parsed = codec.parse(
      { selx: ['package:react', 'package:@scope/name'], ext: ['all'] },
      graph,
    );
    assert.equal(parsed.state.selected, 'x:package:react');
    assert.deepEqual(parsed.ignored, ['selx=package:@scope/name']);
  });

  it('ignores a path target next to a selected external', () => {
    const parsed = codec.parse({ selx: ['package:react'], to: ['src/a.ts'], ext: ['all'] }, graph);
    assert.equal(parsed.state.selected, 'x:package:react');
    assert.equal(parsed.state.target, null);
    assert.deepEqual(parsed.ignored, ['to=src/a.ts']);
  });

  it('ignores a selx that no visible file of the current folder uses', () => {
    const scoped = externalGraph(
      ['app/a.ts', 'lib/b.ts', 'lib/b.test.ts'],
      [],
      [REACT, SCOPED],
      [
        { file: 'app/a.ts', external: 'package:react' },
        { file: 'lib/b.test.ts', external: 'package:@scope/name' },
      ],
    );
    const outside = codec.parse({ selx: ['package:react'], cwd: ['lib'], ext: ['all'] }, scoped);
    assert.equal(outside.state.selected, null);
    assert.deepEqual(outside.ignored, ['selx=package:react']);
    const tests = codec.parse({ selx: ['package:@scope/name'], ext: ['all'] }, scoped);
    assert.deepEqual(tests.ignored, ['selx=package:@scope/name']);
    const shown = codec.parse(
      { selx: ['package:@scope/name'], tests: ['1'], ext: ['all'] },
      scoped,
    );
    assert.equal(shown.state.selected, 'x:package:@scope/name');
  });
});

describe('simpleCodec in the changes view', () => {
  const changes = simpleCodec({ ...NO_LAYERS, view: 'changes' });

  it('hides the unchanged files when the link says nothing', () => {
    const parsed = changes.parse({}, GRAPH);
    assert.equal(parsed.state.hideInactive, true);
    assert.deepEqual(parsed.ignored, []);
  });

  it('writes nothing for the default and inactive=0 once the unchanged files are shown', () => {
    assert.deepEqual(changes.serialize(urlPart({ hideInactive: true }), GRAPH), {});
    assert.deepEqual(changes.serialize(urlPart({ hideInactive: false }), GRAPH), {
      inactive: ['0'],
    });
  });

  it('reads inactive=0 as shown and inactive=1 as hidden', () => {
    assert.equal(changes.parse({ inactive: ['0'] }, GRAPH).state.hideInactive, false);
    assert.equal(changes.parse({ inactive: ['1'] }, GRAPH).state.hideInactive, true);
  });

  it('ignores any other inactive value and keeps the default', () => {
    const parsed = changes.parse({ inactive: ['yes'] }, GRAPH);
    assert.equal(parsed.state.hideInactive, true);
    assert.deepEqual(parsed.ignored, ['inactive=yes']);
  });

  it('leaves the simple view reading inactive=1 only', () => {
    assert.equal(codec.parse({ inactive: ['0'] }, GRAPH).state.hideInactive, false);
    assert.deepEqual(ignoredOf({ inactive: ['0'] }), ['inactive=0']);
  });
});
