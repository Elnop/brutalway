---
'@brutalway/oxlint-config-testing': minor
---

oxlint-config-testing is a new config for test doubles, read from the syntax of vitest, jest and `node:test`: `extends: [testingConfig]` in an oxlint config at the project root. It fails a mock of a `src/` module that does not return the double of `test/support/mocks/<same path>` in the pinned form (`testing/mocked-source-uses-double`: no automock, no inline factory), a partial double (`testing/no-partial-mock`: `requireActual`, `requireMock`, `createMockFromModule`, `importActual`, `importMock`, and `importOriginal` toward `src/`), and a double that does not `import type * as Real` from its own source or package (`testing/double-types-its-source`). It applies to `test/**`, `jest.setup.ts` and `vitest.setup.ts`. See the [upgrade guide](https://github.com/Elnop/brutalway/blob/main/docs/guides/upgrade.md#dependency-cruiser-config-0170-check-tree-0200-and-oxlint-config-testing-010-test-folders) for the wiring of each runner.
