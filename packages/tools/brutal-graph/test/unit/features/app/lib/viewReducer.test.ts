import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { initialViewState, viewReducer } from '#src/features/app/lib/viewReducer.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { chainedFolders } from '#test/support/lib/chainedFolders.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';
import { largeTree } from '#test/support/lib/largeTree.ts';
import { stateStructureOf } from '#test/support/lib/stateStructureOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const GRAPH = syntheticGraph(
  ['main.ts', 'a/b/c.ts', 'a/d.ts', 'a/d.test.ts', 'x/y.ts'],
  [
    ['main.ts', 'a/b/c.ts'],
    ['a/b/c.ts', 'a/d.ts'],
    ['a/d.test.ts', 'a/d.ts'],
    ['x/y.ts', 'a/d.ts'],
  ],
);

function run(graph: Graph, actions: ViewAction[], start = initialViewState()): ViewState {
  return actions.reduce((state, action) => viewReducer(graph, state, action), start);
}

function structureOf(graph: Graph, state: ViewState): ReturnType<typeof viewOf>['structure'] {
  return viewOf(graph, {
    cwd: state.cwd,
    hideTests: state.hideTests,
    overrides: { expanded: state.expanded, collapsed: state.collapsed },
  }).structure;
}

describe('viewReducer', () => {
  it('drops the options of the layer that is turned off or replaced', () => {
    const on = run(GRAPH, [
      { type: 'layer', id: 'a' },
      { type: 'layerState', key: 'a.only', values: ['1'] },
    ]);
    assert.deepEqual(run(GRAPH, [{ type: 'layer', id: null }], on).layerState, {});
    assert.deepEqual(run(GRAPH, [{ type: 'layer', id: 'b' }], on).layerState, {});
    assert.deepEqual(run(GRAPH, [{ type: 'layer', id: 'a' }], on).layerState, {
      'a.only': ['1'],
    });
  });

  it('clears the selection with a layer option change that asks for it', () => {
    const selected = run(GRAPH, [{ type: 'select', key: 'f:0' }]);
    const kept = run(GRAPH, [{ type: 'layerState', key: 'a.only', values: ['1'] }], selected);
    assert.equal(kept.selected, 'f:0');
    const cleared = run(
      GRAPH,
      [{ type: 'layerState', key: 'a.only', values: ['1'], clearSelection: true }],
      selected,
    );
    assert.equal(cleared.selected, null);
  });

  it('keeps a revealed hidden test file selected', () => {
    const state = run(GRAPH, [{ type: 'revealFile', file: 3 }]);
    assert.equal(state.selected, 'f:3');
    assert.equal(state.hideTests, false);
  });

  it('sets, replaces and clears a layer option without touching the layer', () => {
    const on = run(GRAPH, [
      { type: 'layer', id: 'a' },
      { type: 'layerState', key: 'a.only', values: ['1'] },
    ]);
    assert.deepEqual(on.layerState, { 'a.only': ['1'] });
    assert.equal(on.layer, 'a');
    const off = run(GRAPH, [{ type: 'layerState', key: 'a.only', values: [] }], on);
    assert.deepEqual(off.layerState, {});
    assert.equal(off.layer, 'a');
  });

  it('initial state hides tests and shows inactive items', () => {
    const state = initialViewState();
    assert.equal(state.cwd, '');
    assert.equal(state.selected, null);
    assert.equal(state.depth, 2);
    assert.equal(state.hideTests, true);
    assert.equal(state.hideInactive, false);
    assert.equal(state.showTree, true);
    assert.equal(state.showInfo, false);
    assert.equal(state.showSettings, false);
    assert.equal(state.query, '');
    assert.deepEqual(state.expanded, new Set());
    assert.deepEqual(state.collapsed, new Set());
  });

  it('select of the current selection keeps the same state', () => {
    const empty = initialViewState();
    assert.equal(viewReducer(GRAPH, empty, { type: 'select', key: null }), empty);
    const selected = viewReducer(GRAPH, empty, { type: 'select', key: 'f:0' });
    assert.equal(viewReducer(GRAPH, selected, { type: 'select', key: 'f:0' }), selected);
  });

  it('select leaves the structure identical', () => {
    const before = run(GRAPH, [{ type: 'collapse', path: 'a/b' }]);
    const after = viewReducer(GRAPH, before, { type: 'select', key: 'f:0' });
    assert.equal(after.selected, 'f:0');
    assert.deepEqual(after.expanded, before.expanded);
    assert.deepEqual(after.collapsed, before.collapsed);
    assert.deepEqual(structureOf(GRAPH, after), structureOf(GRAPH, before));
  });

  it('go resets overrides', () => {
    const state = run(GRAPH, [
      { type: 'expand', path: 'x' },
      { type: 'collapse', path: 'a/b' },
      { type: 'select', key: 'f:0' },
      { type: 'go', cwd: 'a/b' },
    ]);
    assert.equal(state.cwd, 'a/b');
    assert.equal(state.selected, null);
    assert.deepEqual(state.expanded, new Set());
    assert.deepEqual(state.collapsed, new Set());
    assert.deepEqual(state.treeOpen, new Set(['a', 'a/b']));
  });

  it('go selects the requested item', () => {
    const state = run(GRAPH, [{ type: 'go', cwd: 'a', select: 'f:2' }]);
    assert.equal(state.cwd, 'a');
    assert.equal(state.selected, 'f:2');
  });

  it('enter on a folder goes there', () => {
    const state = run(GRAPH, [{ type: 'enter', key: 'd:a' }]);
    assert.equal(state.cwd, 'a');
    assert.equal(state.selected, null);
  });

  it('enter on a dir ext group goes there', () => {
    const state = run(GRAPH, [
      { type: 'go', cwd: 'a' },
      { type: 'enter', key: 'i:x' },
    ]);
    assert.equal(state.cwd, 'x');
  });

  it('enter on a file ext selects the file in its folder', () => {
    const graph = syntheticGraph(['a/b/main.ts', 'a/x.ts'], [['a/b/main.ts', 'a/x.ts']]);
    const state = run(graph, [
      { type: 'go', cwd: 'a/b' },
      { type: 'enter', key: 'o:a/x.ts' },
    ]);
    assert.equal(state.cwd, 'a');
    assert.equal(state.selected, 'f:1');
  });

  it('stage records the first measured frame and ignores the next ones', () => {
    const first = { size: { w: 1600, h: 1000 }, insets: { top: 1, bottom: 2, left: 3, right: 4 } };
    const second = { ...first, size: { w: 800, h: 600 } };
    const state = run(GRAPH, [
      { type: 'stage', frame: first },
      { type: 'stage', frame: second },
    ]);
    assert.deepEqual(state.frame, first);
    assert.equal(initialViewState().frame, null);
  });

  it('revealFile keeps the selection on a known stage', () => {
    const graph = chainedFolders();
    const frame = {
      size: { w: 1200, h: 800 },
      insets: { top: 24, bottom: 150, left: 24, right: 24 },
    };
    const file = graph.files.findIndex((entry) => entry.path === 'a/c/f3.ts');
    const state = run(graph, [
      { type: 'stage', frame },
      { type: 'go', cwd: 'z' },
      { type: 'revealFile', file },
    ]);
    assert.equal(state.selected, `f:${file}`);
  });

  it('enter on the current folder changes nothing', () => {
    const start = run(GRAPH, [
      { type: 'go', cwd: 'a' },
      { type: 'select', key: 'f:2' },
    ]);
    assert.deepEqual(viewReducer(GRAPH, start, { type: 'enter', key: 'd:a' }), start);
  });

  it('revealFile expands the path inside cwd', () => {
    const graph = largeTree();
    const file = graph.files.findIndex((entry) => entry.path === 'pkg0/mod5/f7.ts');
    const state = run(graph, [{ type: 'revealFile', file }]);
    assert.equal(state.cwd, '');
    assert.equal(state.selected, `f:${file}`);
    assert.deepEqual(state.expanded, new Set(['pkg0/mod5', 'pkg0']));
    assert.equal(structureOf(graph, state).leafOf.get(file), `f:${file}`);
  });

  it('revealFile reopens a collapsed ancestor inside cwd', () => {
    const state = run(GRAPH, [
      { type: 'collapse', path: 'a' },
      { type: 'revealFile', file: 1 },
    ]);
    assert.equal(state.selected, 'f:1');
    assert.deepEqual(state.collapsed, new Set());
    assert.equal(structureOf(GRAPH, state).leafOf.get(1), 'f:1');
  });

  it('revealFile only selects a file already shown', () => {
    const start = run(GRAPH, [{ type: 'collapse', path: 'x' }]);
    const state = viewReducer(GRAPH, start, { type: 'revealFile', file: 1 });
    assert.equal(state.selected, 'f:1');
    assert.deepEqual(state.expanded, new Set());
    assert.deepEqual(state.collapsed, new Set(['x']));
  });

  it('revealFile outside cwd goes to the file folder when the ancestor level does not fit', () => {
    const graph = largeTree();
    const file = graph.files.findIndex((entry) => entry.path === 'pkg0/mod0/f3.ts');
    const state = run(graph, [
      { type: 'go', cwd: 'pkg1' },
      { type: 'revealFile', file },
    ]);
    assert.equal(state.cwd, 'pkg0/mod0');
    assert.equal(state.selected, `f:${file}`);
    assert.deepEqual(state.treeOpen, new Set(['pkg1', 'pkg0', 'pkg0/mod0']));
  });

  it('revealFile outside cwd falls back on the folder of the file', () => {
    const graph = largeTree();
    const file = graph.files.findIndex((entry) => entry.path === 'pkg0/mod5/f3.ts');
    const state = run(graph, [
      { type: 'go', cwd: 'pkg1' },
      { type: 'revealFile', file },
    ]);
    assert.equal(state.cwd, 'pkg0/mod5');
    assert.equal(state.selected, `f:${file}`);
  });

  it('revealFile shows tests to select a test file inside cwd', () => {
    const state = run(GRAPH, [{ type: 'revealFile', file: 3 }]);
    assert.equal(state.cwd, '');
    assert.equal(state.selected, 'f:3');
    assert.equal(state.hideTests, false);
    assert.deepEqual(state.expanded, new Set());
  });

  it('revealFile shows tests to select a test file outside cwd', () => {
    const state = run(GRAPH, [
      { type: 'go', cwd: 'x' },
      { type: 'revealFile', file: 3 },
    ]);
    assert.equal(state.cwd, '');
    assert.equal(state.selected, 'f:3');
    assert.equal(state.hideTests, false);
  });

  it('revealFile on an unknown file changes nothing', () => {
    const start = run(GRAPH, [{ type: 'select', key: 'f:0' }]);
    assert.deepEqual(viewReducer(GRAPH, start, { type: 'revealFile', file: 99 }), start);
  });

  it('collapse clears a selection inside the folder', () => {
    const state = run(GRAPH, [
      { type: 'select', key: 'f:1' },
      { type: 'collapse', path: 'a' },
    ]);
    assert.equal(state.selected, null);
    assert.deepEqual(state.collapsed, new Set(['a']));
  });

  it('collapse keeps the selected folder itself', () => {
    const state = run(GRAPH, [
      { type: 'select', key: 'd:a' },
      { type: 'collapse', path: 'a' },
    ]);
    assert.equal(state.selected, 'd:a');
  });

  it('expand undoes a collapse', () => {
    const state = run(GRAPH, [
      { type: 'collapse', path: 'a' },
      { type: 'expand', path: 'a' },
    ]);
    assert.deepEqual(state.collapsed, new Set());
    assert.deepEqual(state.expanded, new Set(['a']));
  });

  it('toggleTests clears a selection that becomes hidden', () => {
    const state = run(GRAPH, [
      { type: 'toggleTests' },
      { type: 'select', key: 'f:3' },
      { type: 'toggleTests' },
    ]);
    assert.equal(state.hideTests, true);
    assert.equal(state.selected, null);
  });

  it('toggleTests keeps a selection that stays visible', () => {
    const state = run(GRAPH, [{ type: 'select', key: 'f:2' }, { type: 'toggleTests' }]);
    assert.equal(state.hideTests, false);
    assert.equal(state.selected, 'f:2');
  });

  it('display actions leave the selection and the structure alone', () => {
    const state = run(GRAPH, [
      { type: 'select', key: 'f:0' },
      { type: 'depth', depth: 'all' },
      { type: 'toggleInactive' },
      { type: 'query', text: 'Util' },
      { type: 'toggleTreeDir', path: 'a' },
      { type: 'toggleTreeDir', path: 'x' },
      { type: 'toggleTreeDir', path: 'x' },
      { type: 'panel', side: 'tree', open: false },
    ]);
    assert.equal(state.selected, 'f:0');
    assert.equal(state.depth, 'all');
    assert.equal(state.hideInactive, true);
    assert.equal(state.query, 'Util');
    assert.deepEqual(state.treeOpen, new Set(['a']));
    assert.equal(state.showTree, false);
    assert.equal(state.showInfo, false);
  });
});

describe('viewReducer link', () => {
  it('applies a link as a whole', () => {
    const url = {
      cwd: 'a',
      selected: 'f:2',
      depth: 3 as const,
      hideTests: true,
      hideInactive: false,
      expanded: new Set<string>(),
      collapsed: new Set<string>(),
      budget: 30,
      layer: null,
      layerState: {},
      ext: [],
      target: null,
    };
    const state = viewReducer(GRAPH, initialViewState(), { type: 'link', state: url });
    assert.equal(state.cwd, 'a');
    assert.equal(state.selected, 'f:2');
    assert.equal(state.depth, 3);
    assert.equal(state.budget, 30);
    assert.deepEqual(state.treeOpen, new Set(['a']));
  });

  it('switches the active layer and turns it off', () => {
    const on = viewReducer(GRAPH, initialViewState(), { type: 'layer', id: 'a' });
    assert.equal(on.layer, 'a');
    assert.deepEqual(viewReducer(GRAPH, on, { type: 'layer', id: null }), initialViewState());
  });

  it('initial state has no layer and no external kinds', () => {
    assert.equal(initialViewState().layer, null);
    assert.deepEqual(initialViewState().ext, []);
  });
});

describe('viewReducer settings panel', () => {
  it('is closed at first, opens and closes without touching the rest', () => {
    const open = run(GRAPH, [{ type: 'settings', open: true }]);
    assert.equal(open.showSettings, true);
    assert.equal(open.hideTests, true);
    assert.equal(open.selected, null);
    const closed = run(GRAPH, [{ type: 'settings', open: false }], open);
    assert.equal(closed.showSettings, false);
  });

  it('keeps open while its own controls are used', () => {
    const state = run(GRAPH, [
      { type: 'settings', open: true },
      { type: 'toggleTests' },
      { type: 'toggleInactive' },
      { type: 'depth', depth: 'all' },
      { type: 'budget', value: 5 },
    ]);
    assert.equal(state.showSettings, true);
  });
});

const BUDGET_FRAME = {
  size: { w: 1200, h: 800 },
  insets: { top: 24, bottom: 150, left: 24, right: 24 },
};

describe('viewReducer budget', () => {
  it('starts in auto mode', () => {
    assert.equal(initialViewState().budget, null);
  });

  it('a manual budget replaces the automatic one', () => {
    const graph = largeTree();
    const auto = run(graph, [
      { type: 'go', cwd: 'pkg0' },
      { type: 'stage', frame: BUDGET_FRAME },
    ]);
    const manual = viewReducer(graph, auto, { type: 'budget', value: 500 });
    assert.equal(manual.budget, 500);
    assert.ok(stateStructureOf(graph, manual).leaves > stateStructureOf(graph, auto).leaves);
  });

  it('applies a manual budget before the stage is measured', () => {
    const graph = largeTree();
    const start = run(graph, [{ type: 'go', cwd: 'pkg0' }]);
    const manual = viewReducer(graph, start, { type: 'budget', value: 500 });
    assert.ok(stateStructureOf(graph, manual).leaves > stateStructureOf(graph, start).leaves);
  });

  it('clamps the budget to 1..500', () => {
    assert.equal(viewReducer(GRAPH, initialViewState(), { type: 'budget', value: 0 }).budget, 1);
    assert.equal(
      viewReducer(GRAPH, initialViewState(), { type: 'budget', value: 9000 }).budget,
      500,
    );
  });

  it('null goes back to the automatic budget', () => {
    const graph = largeTree();
    const auto = run(graph, [{ type: 'stage', frame: BUDGET_FRAME }]);
    const back = run(
      graph,
      [
        { type: 'budget', value: 500 },
        { type: 'budget', value: null },
      ],
      auto,
    );
    assert.equal(back.budget, null);
    assert.deepEqual(stateStructureOf(graph, back), stateStructureOf(graph, auto));
  });

  it('keeps explicit expand and collapse over the budget', () => {
    const graph = largeTree();
    const state = run(graph, [
      { type: 'collapse', path: 'pkg0' },
      { type: 'budget', value: 500 },
    ]);
    const structure = stateStructureOf(graph, state);
    const pkg0 = structure.root.children.find((child) => child.key === 'd:pkg0');
    assert.equal(pkg0?.kind === 'dir' && pkg0.open, false);
  });

  it('reveals a file with the same manual budget as the screen', () => {
    const graph = largeTree();
    const file = graph.files.findIndex((entry) => entry.path === 'pkg0/mod5/f7.ts');
    const wide = run(graph, [
      { type: 'go', cwd: 'pkg0' },
      { type: 'budget', value: 500 },
      { type: 'revealFile', file },
    ]);
    assert.equal(wide.selected, `f:${file}`);
    assert.deepEqual(wide.expanded, new Set());
    assert.equal(stateStructureOf(graph, wide).leafOf.get(file), `f:${file}`);
    const narrow = run(graph, [
      { type: 'go', cwd: 'pkg0' },
      { type: 'budget', value: 1 },
      { type: 'revealFile', file },
    ]);
    assert.notDeepEqual(narrow.expanded, new Set());
    assert.equal(stateStructureOf(graph, narrow).leafOf.get(file), `f:${file}`);
  });

  describe('exclusive panels', () => {
    const narrow = { ...initialViewState(), exclusivePanels: true };

    it('closes the tree when the settings open', () => {
      const state = run(GRAPH, [{ type: 'settings', open: true }], narrow);
      assert.equal(state.showSettings, true);
      assert.equal(state.showTree, false);
    });

    it('closes the settings when the tree opens', () => {
      const closed = run(GRAPH, [{ type: 'panel', side: 'tree', open: false }], narrow);
      const state = run(
        GRAPH,
        [
          { type: 'settings', open: true },
          { type: 'panel', side: 'tree', open: true },
        ],
        closed,
      );
      assert.equal(state.showTree, true);
      assert.equal(state.showSettings, false);
    });

    it('keeps both open on a wide screen', () => {
      const state = run(GRAPH, [{ type: 'settings', open: true }]);
      assert.equal(state.showTree, true);
      assert.equal(state.showSettings, true);
    });
  });
});

describe('viewReducer externals', () => {
  const external = sampleExternalGraph();

  it('sets the shown kinds in the canonical order', () => {
    const state = run(external, [{ type: 'externals', kinds: ['http', 'package'] }]);
    assert.deepEqual(state.ext, ['package', 'http']);
    assert.deepEqual(run(external, [{ type: 'externals', kinds: [] }], state).ext, []);
  });

  it('ignores kinds this version does not draw', () => {
    assert.deepEqual(run(external, [{ type: 'externals', kinds: ['database', 'http'] }]).ext, [
      'http',
    ]);
  });

  it('keeps the selected external while its kind is shown', () => {
    const state = run(external, [
      { type: 'externals', kinds: ['package', 'http'] },
      { type: 'select', key: 'x:http:api.github.com' },
      { type: 'externals', kinds: ['http'] },
    ]);
    assert.equal(state.selected, 'x:http:api.github.com');
  });

  it('drops the selection of an external that is hidden', () => {
    const state = run(external, [
      { type: 'externals', kinds: ['package', 'http'] },
      { type: 'select', key: 'x:package:react' },
      { type: 'externals', kinds: ['http'] },
    ]);
    assert.equal(state.selected, null);
  });

  it('keeps a selected file when the externals are turned off', () => {
    const state = run(external, [
      { type: 'externals', kinds: ['package'] },
      { type: 'select', key: 'f:0' },
      { type: 'externals', kinds: [] },
    ]);
    assert.equal(state.selected, 'f:0');
  });

  it('selects an external from a link without moving the folder', () => {
    const url = {
      ...initialViewState(),
      selected: 'x:package:react',
      ext: ['package'],
      cwd: 'lib',
    };
    const state = run(external, [{ type: 'link', state: url }]);
    assert.equal(state.selected, 'x:package:react');
    assert.equal(state.cwd, 'lib');
  });
});

const PATH_FILES = [
  'main.ts',
  'a/one.ts',
  'a/deep/two.ts',
  'b/three.ts',
  'a/one.test.ts',
  'z/lonely.ts',
];

const PATH_GRAPH = syntheticGraph(PATH_FILES, [
  ['main.ts', 'a/one.ts'],
  ['main.ts', 'a/deep/two.ts'],
  ['a/one.ts', 'b/three.ts'],
  ['a/deep/two.ts', 'b/three.ts'],
  ['main.ts', 'a/one.test.ts'],
  ['z/lonely.ts', 'main.ts'],
]);

const FROM_MAIN: ViewAction[] = [{ type: 'revealFile', file: 0 }];

function toThree(): ViewState {
  return run(PATH_GRAPH, [...FROM_MAIN, { type: 'target', file: 3 }]);
}

function afterSteps(count: number): ViewState {
  const steps: ViewAction[] = Array.from({ length: count }, () => ({ type: 'pathStep', step: 1 }));
  return run(PATH_GRAPH, steps, toThree());
}

describe('viewReducer paths', () => {
  it('sets the target of the selected file and resets the browsed index', () => {
    const state = run(PATH_GRAPH, [
      ...FROM_MAIN,
      { type: 'target', file: 3 },
      { type: 'pathStep', step: 1 },
      { type: 'target', file: 5 },
    ]);
    assert.equal(state.target, 'f:5');
    assert.equal(state.pathIndex, 0);
    assert.equal(state.picking, false);
  });

  it('ignores a target while no file is selected', () => {
    assert.equal(run(PATH_GRAPH, [{ type: 'target', file: 3 }]).target, null);
    assert.equal(
      run(PATH_GRAPH, [
        { type: 'select', key: 'd:a' },
        { type: 'target', file: 3 },
      ]).target,
      null,
    );
  });

  it('ignores the selected file as its own target', () => {
    assert.equal(run(PATH_GRAPH, [...FROM_MAIN, { type: 'target', file: 0 }]).target, null);
  });

  it('picks the next clicked file as the target instead of selecting it', () => {
    const picking = run(PATH_GRAPH, [...FROM_MAIN, { type: 'pick', open: true }]);
    assert.equal(picking.picking, true);
    const picked = run(PATH_GRAPH, [{ type: 'select', key: 'f:3' }], picking);
    assert.equal(picked.selected, 'f:0');
    assert.equal(picked.target, 'f:3');
    assert.equal(picked.picking, false);
  });

  it('picks from the tree and keeps picking on a folder or the background', () => {
    const picking = run(PATH_GRAPH, [...FROM_MAIN, { type: 'pick', open: true }]);
    assert.equal(run(PATH_GRAPH, [{ type: 'revealFile', file: 3 }], picking).target, 'f:3');
    const untouched = run(
      GRAPH,
      [
        { type: 'select', key: 'd:a' },
        { type: 'select', key: null },
      ],
      picking,
    );
    assert.equal(untouched.picking, true);
    assert.equal(untouched.target, null);
    assert.equal(untouched.selected, 'f:0');
  });

  it('cancels the pick and keeps an existing target', () => {
    const picking = run(PATH_GRAPH, [{ type: 'pick', open: true }], toThree());
    const state = run(PATH_GRAPH, [{ type: 'pick', open: false }], picking);
    assert.equal(state.picking, false);
    assert.equal(state.target, 'f:3');
  });

  it('counts the clicks on a step so that each one moves the camera', () => {
    const state = run(PATH_GRAPH, [
      { type: 'focusStep', file: 1 },
      { type: 'focusStep', file: 1 },
    ]);
    assert.deepEqual(state.stepFocus, { file: 1, count: 2 });
  });

  it('stops picking on close and when the selection goes away', () => {
    const picking = run(PATH_GRAPH, [...FROM_MAIN, { type: 'pick', open: true }]);
    assert.equal(run(PATH_GRAPH, [{ type: 'pick', open: false }], picking).picking, false);
    assert.equal(run(PATH_GRAPH, [{ type: 'target', file: null }], picking).picking, false);
    assert.equal(run(PATH_GRAPH, [{ type: 'go', cwd: 'a' }], picking).picking, false);
  });

  it('clears the target with the selection, when it becomes the selection, or on close', () => {
    const state = toThree();
    assert.equal(run(PATH_GRAPH, [{ type: 'select', key: null }], state).target, null);
    assert.equal(run(PATH_GRAPH, [{ type: 'select', key: 'd:a' }], state).target, null);
    assert.equal(run(PATH_GRAPH, [{ type: 'select', key: 'f:3' }], state).target, null);
    assert.equal(run(PATH_GRAPH, [{ type: 'target', file: null }], state).target, null);
  });

  it('keeps the target while another file is selected', () => {
    const state = run(PATH_GRAPH, [{ type: 'select', key: 'f:1' }], toThree());
    assert.equal(state.target, 'f:3');
    assert.equal(state.pathIndex, 0);
  });

  it('opens the folders of the path in place so every step is shown', () => {
    const start = { ...initialViewState(), budget: 1 };
    const state = run(PATH_GRAPH, [...FROM_MAIN, { type: 'target', file: 3 }], start);
    const { leafOf } = stateStructureOf(PATH_GRAPH, state);
    for (const file of [0, 1, 3]) {
      assert.equal(leafOf.get(file), `f:${file}`);
    }
  });

  it('moves to the folder that holds the whole path when a step is outside the folder', () => {
    const start = run(PATH_GRAPH, [
      { type: 'go', cwd: 'a/deep' },
      { type: 'revealFile', file: 2 },
    ]);
    const state = run(PATH_GRAPH, [{ type: 'target', file: 3 }], start);
    assert.equal(state.cwd, '');
    assert.equal(stateStructureOf(PATH_GRAPH, state).leafOf.get(3), 'f:3');
  });

  it('shows the tests to reach a test file and hides it again with the tests', () => {
    const state = run(PATH_GRAPH, [...FROM_MAIN, { type: 'target', file: 4 }]);
    assert.equal(state.hideTests, false);
    assert.equal(state.target, 'f:4');
    assert.equal(run(PATH_GRAPH, [{ type: 'toggleTests' }], state).target, null);
  });

  it('shows the tests when the browsed path goes through a test file', () => {
    const graph = syntheticGraph(
      ['a.ts', 'a.test.ts', 'b.ts'],
      [
        ['a.ts', 'a.test.ts'],
        ['a.test.ts', 'b.ts'],
      ],
    );
    const state = run(graph, [
      { type: 'revealFile', file: 0 },
      { type: 'target', file: 2 },
    ]);
    assert.equal(state.target, 'f:2');
    assert.equal(state.hideTests, false);
    assert.equal(stateStructureOf(graph, state).leafOf.get(1), 'f:1');
  });

  it('closes a path through a test file when the tests are hidden again', () => {
    const graph = syntheticGraph(
      ['a.ts', 'a.test.ts', 'b.ts'],
      [
        ['a.ts', 'a.test.ts'],
        ['a.test.ts', 'b.ts'],
      ],
    );
    const shown = run(graph, [
      { type: 'revealFile', file: 0 },
      { type: 'target', file: 2 },
    ]);
    const hidden = run(graph, [{ type: 'toggleTests' }], shown);
    assert.equal(hidden.hideTests, true);
    assert.equal(hidden.target, null);
    assert.equal(run(PATH_GRAPH, [{ type: 'toggleTests' }], toThree()).target, 'f:3');
  });

  it('forgets the focused step when the selection or the link changes', () => {
    const focused = run(PATH_GRAPH, [{ type: 'focusStep', file: 1 }], toThree());
    assert.equal(run(PATH_GRAPH, [{ type: 'select', key: 'f:1' }], focused).stepFocus, null);
    const url = {
      cwd: '',
      selected: 'f:0',
      depth: 2 as const,
      hideTests: true,
      hideInactive: false,
      expanded: new Set<string>(),
      collapsed: new Set<string>(),
      budget: 24,
      layer: null,
      layerState: {},
      ext: [],
      target: 'f:3',
    };
    assert.equal(run(PATH_GRAPH, [{ type: 'link', state: url }], focused).stepFocus, null);
  });

  it('keeps the tests hidden when the path does not need them', () => {
    assert.equal(toThree().hideTests, true);
  });

  it('browses the shortest paths and wraps around', () => {
    const indexes = [0, 1, 2].map((count) => afterSteps(count).pathIndex);
    assert.deepEqual(indexes, [0, 1, 0]);
    assert.equal(run(PATH_GRAPH, [{ type: 'pathStep', step: -1 }], toThree()).pathIndex, 1);
  });

  it('opens the folders of the browsed path', () => {
    const start = { ...initialViewState(), budget: 1 };
    const state = run(
      PATH_GRAPH,
      [...FROM_MAIN, { type: 'target', file: 3 }, { type: 'pathStep', step: 1 }],
      start,
    );
    assert.equal(stateStructureOf(PATH_GRAPH, state).leafOf.get(2), 'f:2');
  });

  it('swaps the source and the target to see the reverse path', () => {
    const state = run(PATH_GRAPH, [
      ...FROM_MAIN,
      { type: 'target', file: 5 },
      { type: 'pathReverse' },
    ]);
    assert.equal(state.selected, 'f:5');
    assert.equal(state.target, 'f:0');
    assert.equal(state.pathIndex, 0);
  });

  it('starts a path from the file selected before', () => {
    const state = run(PATH_GRAPH, [
      ...FROM_MAIN,
      { type: 'revealFile', file: 3 },
      { type: 'pathFromPrevious' },
    ]);
    assert.equal(state.selected, 'f:0');
    assert.equal(state.target, 'f:3');
  });

  it('does nothing from a previous file that does not exist', () => {
    const state = run(PATH_GRAPH, [...FROM_MAIN, { type: 'pathFromPrevious' }]);
    assert.equal(state.selected, 'f:0');
    assert.equal(state.target, null);
  });
});

describe('viewReducer externals and paths', () => {
  it('never turns an external into the end of an import path', () => {
    const graph = sampleExternalGraph();
    const state = run(graph, [
      { type: 'externals', kinds: ['package'] },
      { type: 'select', key: 'f:0' },
      { type: 'pick', open: true },
      { type: 'select', key: 'x:package:react' },
    ]);
    assert.equal(state.target, null);
    assert.equal(state.selected, 'f:0');
  });

  it('is back to the plain state after the externals were on and off', () => {
    const graph = sampleExternalGraph();
    const original = initialViewState();
    const state = run(graph, [
      { type: 'externals', kinds: ['package', 'builtin', 'http'] },
      { type: 'select', key: 'x:package:react' },
      { type: 'externals', kinds: [] },
    ]);
    assert.deepEqual(state, original);
  });
});
