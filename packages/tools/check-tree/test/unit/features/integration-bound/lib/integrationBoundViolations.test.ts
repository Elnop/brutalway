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
