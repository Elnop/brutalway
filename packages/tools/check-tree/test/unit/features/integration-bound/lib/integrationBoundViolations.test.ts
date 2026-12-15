import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as bound from '#src/features/integration-bound/lib/integrationBoundViolations.ts';
import type { ImportedModule } from '#src/shared/features/imported-modules/ImportedModuleTypes.ts';

const TEST = 'test/integration/features/cart/lib/checkout.test.ts';
const ENTRY = 'src/features/cart/lib/checkout.ts';
const TAX = 'src/features/cart/lib/tax.ts';
const BOUND =
  'an integration test only imports its entry, what the entry imports and the stores (xStore.ts)';
const WAY_OUT = 'split the test, or move it to unit/ with a double';

type Edge = { runtime: string[]; types?: string[] };

function graph(edges: Record<string, Edge>): ImportedModule[] {
  const sources = new Set(Object.keys(edges));
  for (const { runtime, types = [] } of Object.values(edges)) {
    for (const target of [...runtime, ...types]) sources.add(target);
  }
  return [...sources].map((source) => {
    const { runtime, types = [] } = edges[source] ?? { runtime: [] };
    return { source, imports: [...runtime, ...types], runtimeImports: runtime };
  });
}

function messagesOf(modules: readonly ImportedModule[], platforms?: readonly string[]) {
  return bound.integrationBoundViolations('src', modules, platforms).map(({ message }) => message);
}

describe('integrationBoundViolations', () => {
  it('the entry and a file the entry imports at runtime are inside the bound', () => {
    const modules = graph({
      [TEST]: { runtime: [ENTRY, 'src/features/cart/lib/price.ts'] },
      [ENTRY]: { runtime: ['src/features/cart/lib/price.ts'] },
    });
    assert.deepEqual(messagesOf(modules), []);
  });

  it('a file the entry does not import is reported with the entry and the way out', () => {
    const modules = graph({
      [TEST]: { runtime: [ENTRY, 'src/features/cart/lib/tax.ts'] },
      [ENTRY]: { runtime: [] },
    });
    assert.deepEqual(messagesOf(modules), [
      `${TEST} imports ${TAX}, which ${ENTRY} does not import at runtime: ${BOUND}, ${WAY_OUT}`,
    ]);
    const [violation] = bound.integrationBoundViolations('src', modules);
    assert.equal(violation?.rule, 'integration-bound');
    assert.equal(violation?.path, TEST);
  });

  it('an import of an import of the entry is reported', () => {
    const modules = graph({
      [TEST]: { runtime: [ENTRY, 'src/features/cart/lib/deep.ts'] },
      [ENTRY]: { runtime: ['src/features/cart/lib/price.ts'] },
      'src/features/cart/lib/price.ts': { runtime: ['src/features/cart/lib/deep.ts'] },
    });
    assert.equal(messagesOf(modules).length, 1);
  });

  it('a type-only import of the entry is out of bound as a value and free as a type', () => {
    const entry = { runtime: [], types: ['src/features/cart/lib/Cart.ts'] };
    const asValue = graph({
      [TEST]: { runtime: [ENTRY, 'src/features/cart/lib/Cart.ts'] },
      [ENTRY]: entry,
    });
    const asType = graph({
      [TEST]: { runtime: [ENTRY], types: ['src/features/cart/lib/Cart.ts'] },
      [ENTRY]: entry,
    });
    assert.equal(messagesOf(asValue).length, 1);
    assert.deepEqual(messagesOf(asType), []);
  });

  it('a platform variant of the entry is allowed', () => {
    const modules = graph({
      'test/integration/features/cart/Cart.test.tsx': {
        runtime: ['src/features/cart/Cart.native.tsx', 'src/features/cart/Cart.tsx'],
      },
      'src/features/cart/Cart.tsx': { runtime: [] },
      'src/features/cart/Cart.native.tsx': { runtime: [] },
    });
    assert.deepEqual(messagesOf(modules, ['native', 'web']), []);
  });

  describe('a test with a platform suffix', () => {
    const PLATFORMS = ['android', 'ios', 'native', 'web'];
    const WEB_TEST = 'test/integration/features/player/Player.web.test.tsx';
    const PLAIN_TEST = 'test/integration/features/player/Player.test.tsx';
    const PLAYER = 'src/features/player/Player.tsx';
    const PLAYER_WEB = 'src/features/player/Player.web.tsx';
    const PLAYER_NATIVE = 'src/features/player/Player.native.tsx';
    const CONTROLS = 'src/features/player/Controls.tsx';
    const CONTROLS_WEB = 'src/features/player/Controls.web.tsx';
    const CONTROLS_NATIVE = 'src/features/player/Controls.native.tsx';
    const variants = {
      [PLAYER]: { runtime: [CONTROLS] },
      [CONTROLS]: { runtime: [] },
      [CONTROLS_WEB]: { runtime: [] },
      [CONTROLS_NATIVE]: { runtime: [] },
    };

    function reported(imported: string, entry: string, test = WEB_TEST): string {
      const reason = `does not import at runtime: ${BOUND}, ${WAY_OUT}`;
      return `${test} imports ${imported}, which ${entry} ${reason}`;
    }

    it('the explicit web variant of an import of the entry is allowed', () => {
      const modules = graph({ ...variants, [WEB_TEST]: { runtime: [PLAYER, CONTROLS_WEB] } });
      assert.deepEqual(messagesOf(modules, PLATFORMS), []);
    });

    it('the unsuffixed path of an import that has a web variant is allowed', () => {
      const modules = graph({ ...variants, [WEB_TEST]: { runtime: [PLAYER, CONTROLS] } });
      assert.deepEqual(messagesOf(modules, PLATFORMS), []);
    });

    it('a native variant of an import of the entry is reported with the entry used', () => {
      const modules = graph({ ...variants, [WEB_TEST]: { runtime: [PLAYER, CONTROLS_NATIVE] } });
      assert.deepEqual(messagesOf(modules, PLATFORMS), [reported(CONTROLS_NATIVE, PLAYER)]);
    });

    it('another variant of the unit of the test is reported', () => {
      const modules = graph({
        ...variants,
        [PLAYER_NATIVE]: { runtime: [] },
        [WEB_TEST]: { runtime: [PLAYER, PLAYER_NATIVE] },
      });
      assert.deepEqual(messagesOf(modules, PLATFORMS), [reported(PLAYER_NATIVE, PLAYER)]);
    });

    it('the web variant of the entry is the only entry when it exists', () => {
      const modules = graph({
        ...variants,
        [PLAYER_WEB]: { runtime: ['src/features/player/Seek.tsx'] },
        'src/features/player/Seek.web.tsx': { runtime: [] },
        [WEB_TEST]: {
          runtime: [PLAYER_WEB, 'src/features/player/Seek.tsx', CONTROLS],
        },
      });
      assert.deepEqual(messagesOf(modules, PLATFORMS), [reported(CONTROLS, PLAYER_WEB)]);
    });

    it('a second platform reports the native variant and accepts its own', () => {
      const iosTest = 'test/integration/features/player/Player.ios.test.tsx';
      const controlsIos = 'src/features/player/Controls.ios.tsx';
      const withIos = { ...variants, [controlsIos]: { runtime: [] } };
      const ok = graph({ ...withIos, [iosTest]: { runtime: [PLAYER, controlsIos, CONTROLS] } });
      const bad = graph({ ...withIos, [iosTest]: { runtime: [PLAYER, CONTROLS_NATIVE] } });
      assert.deepEqual(messagesOf(ok, PLATFORMS), []);
      assert.deepEqual(messagesOf(bad, PLATFORMS), [reported(CONTROLS_NATIVE, PLAYER, iosTest)]);
    });

    it('the base file of an entry that has a web variant is accepted as that variant', () => {
      const modules = graph({
        ...variants,
        [PLAYER_WEB]: { runtime: [CONTROLS_WEB] },
        [WEB_TEST]: { runtime: [PLAYER, CONTROLS] },
      });
      assert.deepEqual(messagesOf(modules, PLATFORMS), []);
    });

    it('an index file resolves to its web variant', () => {
      const test = 'test/integration/features/player/index.web.test.ts';
      const index = 'src/features/player/index.ts';
      const util = 'src/features/player/util.ts';
      const modules = graph({
        [index]: { runtime: [util] },
        [util]: { runtime: [] },
        'src/features/player/util.web.ts': { runtime: [] },
        [test]: { runtime: [index, 'src/features/player/util.web.ts', util] },
      });
      assert.deepEqual(messagesOf(modules, PLATFORMS), []);
    });

    it('an explicit native import of the entry is allowed', () => {
      const modules = graph({
        ...variants,
        [PLAYER]: { runtime: [CONTROLS_NATIVE] },
        [WEB_TEST]: { runtime: [PLAYER, CONTROLS_NATIVE] },
      });
      assert.deepEqual(messagesOf(modules, PLATFORMS), []);
    });

    it('a variant with another extension is not the variant of the file', () => {
      const util = 'src/features/player/util.ts';
      const utilWeb = 'src/features/player/util.web.tsx';
      const modules = graph({
        [PLAYER]: { runtime: [util] },
        [util]: { runtime: [] },
        [utilWeb]: { runtime: [] },
        [WEB_TEST]: { runtime: [PLAYER, utilWeb] },
      });
      assert.deepEqual(messagesOf(modules, PLATFORMS), [reported(utilWeb, PLAYER)]);
    });

    it('a json file of the unit is never the entry', () => {
      const modules = graph({
        ...variants,
        'src/features/player/Player.web.json': { runtime: [] },
        [WEB_TEST]: { runtime: [PLAYER, CONTROLS_WEB] },
      });
      assert.deepEqual(messagesOf(modules, PLATFORMS), []);
    });

    it('a test without platform suffix keeps exact paths and every variant as entry', () => {
      const modules = graph({
        ...variants,
        [PLAYER_WEB]: { runtime: [] },
        [PLAIN_TEST]: {
          runtime: [PLAYER, PLAYER_WEB, CONTROLS_WEB],
        },
      });
      assert.deepEqual(messagesOf(modules, PLATFORMS), [
        reported(CONTROLS_WEB, PLAYER, PLAIN_TEST),
      ]);
    });
  });

  it('a same-named file in a subfolder or in another folder is not the entry', () => {
    const modules = graph({
      [TEST]: { runtime: [ENTRY, TAX] },
      [ENTRY]: { runtime: [] },
      'src/features/cart/lib/sub/checkout.ts': { runtime: [TAX] },
      'src/features/other/lib/checkout.ts': { runtime: [TAX] },
    });
    assert.equal(messagesOf(modules).length, 1);
  });

  it('any store of src is allowed', () => {
    const modules = graph({
      [TEST]: {
        runtime: [
          ENTRY,
          'src/features/cart/stores/cartStore.ts',
          'src/shared/features/s/sStore.ts',
        ],
      },
      [ENTRY]: { runtime: [] },
    });
    assert.deepEqual(messagesOf(modules), []);
  });

  it('a value file of src and a double of test/support are allowed', () => {
    const modules = graph({
      [TEST]: {
        runtime: [
          ENTRY,
          'src/shared/features/x/XConfig.ts',
          'src/shared/features/x/XTypes.ts',
          'src/shared/features/x/XKeys.ts',
          'src/shared/features/x/XError.ts',
          'src/shared/features/x/x.json',
          'test/support/mocks/api.ts',
        ],
      },
      [ENTRY]: { runtime: [] },
    });
    assert.deepEqual(messagesOf(modules), []);
  });

  it('a project without test/integration has no violation and no crash', () => {
    const modules = graph({
      [ENTRY]: { runtime: [] },
      'test/unit/a.test.ts': { runtime: [ENTRY] },
    });
    assert.deepEqual(messagesOf(modules), []);
  });

  it('an orphan test without entry has no violation of this rule', () => {
    const modules = graph({ [TEST]: { runtime: ['src/features/cart/lib/tax.ts'] } });
    assert.deepEqual(messagesOf(modules), []);
  });

  it('a nested checked folder reads the test folder next to it', () => {
    const modules = graph({
      'packages/x/test/integration/a.test.ts': {
        runtime: ['packages/x/src/a.ts', 'packages/x/src/b.ts'],
      },
      'packages/x/src/a.ts': { runtime: [] },
    });
    const violations = bound.integrationBoundViolations('packages/x/src', modules);
    assert.deepEqual(
      violations.map(({ path }) => path),
      ['test/integration/a.test.ts'],
    );
  });
});
