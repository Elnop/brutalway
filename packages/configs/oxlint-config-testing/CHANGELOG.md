# @brutalway/oxlint-config-testing

## 0.4.0

### Minor Changes

- 7a3f5fc: BREAKING: the exported entry `testingConfig` is now `testingPreset`, in `src/testingPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.

## 0.3.2

### Patch Changes

- b450f45: The message of `double-types-its-source` for an untyped export shows the constant form, `export const x = value satisfies typeof Real.x`, next to the function forms.

## 0.3.1

### Patch Changes

- f73105a: `export-placement` accepts an exported object whose members are typed mock calls (`{ send: jest.fn<typeof Real.api.send>() } satisfies typeof Real.api`, `vi.fn` too, one type argument and zero or one argument): such an object holds a function member. An object of untyped `jest.fn()` stays rejected. `oxlint-config-testing` already accepts this object form in a double, and a fixture now covers the one with no implementation.

## 0.3.0

### Minor Changes

- eb8f954: A typed mock function no longer needs an implementation: `export-placement` accepts `jest.fn<typeof f>()` and `vi.fn<typeof f>()` (one type argument, zero or one argument), and `double-types-its-source` accepts a `jest.fn` or `vi.fn` without an argument in a double and rejects more than one. With `resetMocks: true`, Jest wipes implementations before each test and the test configures the mock; under Vitest, `mockReset` restores the implementation given to `vi.fn`.

## 0.2.0

### Minor Changes

- 035cfb7: `double-types-its-source` checks every export of a double, not only its type import: each export is typed against the export of the same name (`jest.fn<typeof Real.x>(impl)` or `vi.fn<typeof Real.x>(impl)`, a function followed by `x satisfies typeof Real.x;`, `<value> satisfies typeof Real.x`, an object `satisfies typeof Real.api`, `export default` against `Real.default`). Casts, `Partial` and other wrapped types, untyped exports, export lists, re-exports, `export *`, a `jest.fn` or `vi.fn` without a type argument or an implementation, and a runner that is not a named import are reported.

  The messages of `mocked-source-uses-double` name the runner of the file: a Jest file is offered `require(...)` next to `import(...)` and no longer reads about vitest, a Vitest file is offered `import(...)` only, and the message for a `require()` or `import()` that loads the runner or takes a non-literal name no longer lists runners.

## 0.1.0

### Minor Changes

- a200118: oxlint-config-testing is a new config for test doubles, read from the syntax of vitest, jest and `node:test`: `extends: [testingConfig]` in an oxlint config at the project root. It fails a mock of a `src/` module that does not return the double of `test/support/mocks/<same path>` in the pinned form (`testing/mocked-source-uses-double`: no automock, no inline factory), a partial double (`testing/no-partial-mock`: `jest.requireActual`, `jest.requireMock`, `jest.createMockFromModule`, `vi.importActual` and `vi.importMock` with a `src/` path or a non-literal argument, an npm package as argument being allowed; an `importOriginal` toward `src/` is reported by `testing/mocked-source-uses-double`), and a double that does not `import type * as Real` from its own source or package (`testing/double-types-its-source`). It applies to `test/**`, `jest.setup.ts` and `vitest.setup.ts`. See the [upgrade guide](https://github.com/Elnop/brutalway/blob/main/docs/guides/upgrade.md#dependency-cruiser-config-0170-check-tree-0200-and-oxlint-config-testing-010-test-folders) for the wiring of each runner.
