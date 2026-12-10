# @brutalway/oxlint-config-testing

Oxlint config for test doubles. It reads the syntax of vitest, jest and `node:test` and applies to `test/**` and to the runner setup files `jest.setup.ts` and `vitest.setup.ts` at the root. It does not extend another config.

## Install

```sh
npm install --save-dev @brutalway/oxlint-config-testing oxlint
```

```ts
import { testingConfig } from '@brutalway/oxlint-config-testing';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [testingConfig] });
```

## Rules

All three are `error`.

### `testing/mocked-source-uses-double`

A mock of a module of `src/` returns the double of the same path in `test/support/mocks/`, written in one form. A `src/` path is `@/…`, `#src/…`, or a relative path that resolves into the `src/` of the nearest folder holding a `package.json`. A path outside `src/` (an npm package) is not checked, and an `importOriginal` toward a package stays allowed.

Vitest returns the double from a parameterless arrow, sync or `async`, whose whole body is `import()` of it:

```ts
vi.mock('@/features/cart/cartTotal', () => import('@test-support/mocks/features/cart/cartTotal'));
```

Jest does the same with `require`, for `jest.mock`, `jest.doMock` and `jest.unstable_mockModule`. `jest.setMock` takes the exports, so its second argument is the `require` itself, `jest.setMock('@/…', require('@test-support/mocks/…'))`, and an arrow is rejected:

```ts
jest.mock('@/features/cart/cartTotal', () => require('@test-support/mocks/features/cart/cartTotal'));
```

`node:test` imports the double statically and spreads it, and the unit under test is imported after the mock:

```ts
import * as double from '#test-support/mocks/features/cart/cartTotal.ts';

mock.module('#src/features/cart/cartTotal.ts', { exports: { ...double } });
```

The alias of the double is `@test-support/` or `#test-support/`, the extension `.ts` or `.tsx` is optional on both sides, and the path is the same. A `src/` path is `@/…`, `#src/…`, `src/…`, or a relative or absolute path that resolves into the `src/` of the nearest folder holding a `package.json`.

Rejected: an automock, an inline factory, a double of another path, a relative path to the double, a factory with a parameter (an `importOriginal` toward `src/` included), a block body, anything else in `exports`. The first argument is a string literal, or `import('…')` of one, anything else (a variable, a template literal with expressions) is rejected.

The mock object is found by its binding: `jest` and `vi` as globals or imported (renamed or not, or through a namespace import such as `vitest.vi`, or `globalThis.vi`), a `const x = jest` alias, `mock` imported from `node:test`, and any `<expr>.mock.module` (so `t.mock.module` and `test.mock.module`). Dot, bracket (`jest['mock']`), non-null (`vi.mock!`) and cast (`(vi as any).mock`) spellings are read like the plain call, for every mock name, and so are the destructured names (`const { mock } = vi`, `({ doMock: dm } = jest)`, `const { mock: m = f } = vi`) when called directly. Any other way to reach a mock method is rejected as an unrecognized spelling: `(0, vi.mock)(…)`, `vi.mock.call(…)`, `const m = vi.mock`, an alias passed around, a computed key.

### `testing/no-partial-mock`

`jest.requireActual`, `jest.requireMock`, `jest.createMockFromModule`, `vi.importActual` and `vi.importMock` are rejected, for each of the five names, with the dot, the bracket (`jest['requireActual']`), the destructured (`const { requireActual } = jest`), the renamed (`v.importActual`), the aliased (`const j = jest`), the wrapped (`(vi as any).importActual`, `vi.importActual!`) and the namespaced spellings. A partial double keeps real code, a complete one in `test/support/mocks/` follows the signature of the real module.

### `testing/double-types-its-source`

Only on `test/support/mocks/**`. A double of `test/support/mocks/<p>.ts` or `.tsx` holds `import type * as Real from '@/<p>'` or `from '#src/<p>'`, with or without `.ts` or `.tsx`, so a change of the real signature breaks the double at the type check. A platform variant (`b.ios.ts`) types against its own variant. A double under `test/support/mocks/node-packages/<package>.ts` types against the package itself: `import type * as Real from '<package>'`.

## Why

A double typed against the real module cannot drift from it, a partial one keeps real code that runs in the test, and one place for the doubles lets the other checkers (check-tree, dependency-cruiser) see them.
