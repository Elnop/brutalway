# @brutalway/oxlint-config-testing

Oxlint config for test doubles. It reads the syntax of vitest, jest and `node:test` and applies to `test/**` and to the runner setup files `jest.setup.ts` and `vitest.setup.ts` at the root. It does not extend another config. Its globs (`test/**`, `jest.setup.ts`, `vitest.setup.ts`) resolve relative to the oxlint config file, so the config that extends `testingConfig` sits at the project root.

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

A mock of a module of `src/` returns the double of the same path in `test/support/mocks/`, written in one form. A `src/` path is `@/…`, `#src/…`, `src/…`, or a relative or absolute path that resolves into the `src/` of the nearest folder holding a `package.json`. A path outside `src/` (an npm package) is not checked, and an `importOriginal` toward a package stays allowed.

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

The alias of the double is `@test-support/` or `#test-support/`, the extension `.ts` or `.tsx` is optional on both sides, and the path is the same.

Rejected: an automock, an inline factory, a double of another path, a relative path to the double, a factory with a parameter (an `importOriginal` toward `src/` included), a block body, anything else in `exports`. The first argument is a string literal, or `import('…')` of one, anything else (a variable, a template literal with expressions) is rejected.

The mock object is found by its binding, with the scope analysis of Oxlint, so a use above its alias and a parameter or local that reuses a name are told apart. The bindings are `jest` and `vi` as globals or imported (renamed or not, or through a namespace import such as `vitest.vi`, or `globalThis.vi`), a `const x = jest` or `x = vi` alias, `mock` imported from `node:test`, and any `<expr>.mock.module` (so `t.mock.module` and `test.mock.module`). Dot, bracket (`jest['mock']`), non-null (`vi.mock!`) and cast (`(vi as any).mock`) spellings are read like the plain call, for every mock name, and so are the destructured names (`const { mock } = vi`, `({ doMock: dm } = jest)`, `const { mock: m = f } = vi`, and nested patterns from the global objects or a runner namespace such as `const { vi: { mock } } = globalThis`) when called directly.

Rejected as an unrecognized spelling:

- a mock method reached any other way: `(0, vi.mock)(…)`, `vi.mock.call(…)`, `const m = vi.mock`, a method alias that is not called directly
- a computed key that is not a literal, on any mock object (`mock[name]`, `vi[name]`), and a rest element in a destructuring
- a reference to a mock object that is not the object of a member access, the initializer of a variable or the right side of an assignment: passing `vi` as an argument, putting it in an array or an object, assigning it to a property, exporting it (`export { x }`, `export const whole = vi`)
- vitest, `@jest/globals` and `node:test` reached by `require()` or `import()`: import them with a static `import` declaration. A `require()` or `import()` whose specifier is not a string literal is rejected too, since it may load one of them
- a non-literal computed key on `globalThis`, `global`, `window`, `self` or a runner namespace (`globalThis['v' + 'i']`)
- the `mock` property of the context of a `node:test` callback (`test('x', (t) => { helper(t.mock); })`) passed, stored, returned or exported: use it as `t.mock.module(…)`. A context destructured in the callback parameter or in a declaration (`({ mock }) =>`, `const { mock: m } = t`, nested forms) gives `mock` the same status, and a rest element or a computed key there is rejected. The metadata of a Jest or Vitest mock function (`fn.mock.calls`) is not concerned

Residual limit: a mock object that reaches a function only through a parameter of another function is read where it is passed (the argument above), not inside the function, and data flow through other values (a getter, a `Proxy`, an object built from the bindings by a helper) is out of reach of a linter.

### `testing/no-partial-mock`

`jest.requireActual`, `jest.requireMock`, `jest.createMockFromModule`, `vi.importActual` and `vi.importMock` are rejected when their argument is a `src/` path (as defined for the previous rule) or is not a string literal (a variable, a template literal with expressions, no argument). An npm package as argument is allowed (`jest.requireActual('react-native')`, `vi.importActual('lodash')`), as an `importOriginal` toward a package is. The rejection holds, for each of the five names, with the dot, the bracket (`jest['requireActual']`), the destructured (`const { requireActual } = jest`), the renamed (`v.importActual`), the aliased (`const j = jest`), the wrapped (`(vi as any).importActual`, `vi.importActual!`), the namespaced and the dynamically imported (`const { vi } = await import('vitest')`, itself rejected) spellings. Only the direct call of the dot, bracket, renamed, aliased and wrapped spellings can be read as targeting a package: a destructured or otherwise detached helper is rejected whatever it is later called with. An `importOriginal` toward `src/` is reported by `testing/mocked-source-uses-double`, not by this rule. The residual limit of the previous rule applies: `fn = (o) => o.requireActual('@/a/b')` is read where `vi` is passed to it. A partial double keeps real code, a complete one in `test/support/mocks/` follows the signature of the real module.

### `testing/double-types-its-source`

Only on `test/support/mocks/**`. A double of `test/support/mocks/<p>.ts` or `.tsx` holds `import type * as Real from '@/<p>'` or `from '#src/<p>'`, with or without `.ts` or `.tsx`, so a change of the real signature breaks the double at the type check. A platform variant (`b.ios.ts`) types against its own variant. A double under `test/support/mocks/node-packages/<package>.ts` types against the package itself: `import type * as Real from '<package>'`.

The type import is the first check, and when it is missing it is the only thing reported. Once it is there, every export of the double is typed against the export of the same name, `Real` being whatever local name the `import type * as` uses:

- a function mock: `export const x = jest.fn<typeof Real.x>(impl)` or `jest.fn<typeof Real.x>()` (the implementation is optional), with `import { jest } from '@jest/globals'` (`vi.fn` with `import { vi } from 'vitest'`)
- a function: `export function x() {}` followed (or preceded) by the top-level statement `x satisfies typeof Real.x;`
- any other value: `export const x = <value> satisfies typeof Real.x`
- an object of mocks: `export const api = { next: jest.fn<typeof Real.api.next>(impl) } satisfies typeof Real.api`. The object carries `satisfies typeof Real.<same name>`; the type arguments of its members are checked by `tsc` through that `satisfies`, not by name
- the default export: `export default jest.fn<typeof Real.default>(impl)`, or `export default <value> satisfies typeof Real.default`
- type exports (`export type T = Real.T`, `export interface`, `export type { Real }`, `export { type Real }`) are left alone
- `typeof Real.x<T>` (an instantiation expression) is accepted when the name is `x`, and rejected as another export otherwise

Rejected: an export typed against another name (`jest.fn<typeof Real.y>` exported as `x`), a wrapped type (`Partial<typeof Real.x>`, in a type argument or a `satisfies`), a cast (`as`, `<T>value`), an export with no typing at all (a function with no `satisfies` statement, a setter with no counterpart, an anonymous default function), an export list (`export { a as b }`), a re-export (`export { x } from '…'`), `export *`, and a destructured or class export. Every `jest.fn` or `vi.fn` call of the file, members included, takes exactly one type argument and at most one argument, its implementation. The implementation is optional: `jest.fn<typeof Real.x>()` is accepted, since with `resetMocks: true` Jest wipes implementations before each test and the test configures the mock itself, while under Vitest `mockReset` restores the implementation given to `vi.fn`. `jest` must be the unaliased named import of `@jest/globals` and `vi` the unaliased named import of `vitest`: a `.fn` call on a global, an import alias (`import { jest as j }`), a namespace (`g.jest.fn`), a wrapped runner (`(jest as any).fn`, `jest!.fn`) or another module is rejected. The check is syntactic, with no type information, so it does not track a runner copied into a variable (`const j = jest; j.fn()`) nor a sequence expression (`(0, jest).fn()`): those calls are read as no mock function at all. When a function has several `satisfies` statements, each one that is not `typeof Real.<name>` is reported.

## Why

A double typed against the real module cannot drift from it, a partial one keeps real code that runs in the test, and one place for the doubles lets the other checkers (check-tree, dependency-cruiser) see them.
