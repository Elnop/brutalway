---
'@brutalway/oxlint-config-testing': minor
---

`double-types-its-source` checks every export of a double, not only its type import: each export is typed against the export of the same name (`jest.fn<typeof Real.x>(impl)` or `vi.fn<typeof Real.x>(impl)`, a function followed by `x satisfies typeof Real.x;`, `<value> satisfies typeof Real.x`, an object `satisfies typeof Real.api`, `export default` against `Real.default`). Casts, `Partial` and other wrapped types, untyped exports, export lists, re-exports, `export *`, a `jest.fn` or `vi.fn` without a type argument or an implementation, and a runner that is not a named import are reported.

The messages of `mocked-source-uses-double` name the runner of the file: a Jest file is offered `require(...)` next to `import(...)` and no longer reads about vitest, a Vitest file is offered `import(...)` only, and the message for a `require()` or `import()` that loads the runner or takes a non-literal name no longer lists runners.
