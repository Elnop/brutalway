---
'@brutalway/oxlint-config-typescript': minor
'@brutalway/oxlint-config-testing': minor
---

A typed mock function no longer needs an implementation: `export-placement` accepts `jest.fn<typeof f>()` and `vi.fn<typeof f>()` (one type argument, zero or one argument), and `double-types-its-source` accepts a `jest.fn` or `vi.fn` without an argument in a double and rejects more than one. Under Jest, `resetMocks: true` wipes implementations before each test and the test configures the mock; under Vitest, `mockReset` restores the implementation given to `vi.fn`.
