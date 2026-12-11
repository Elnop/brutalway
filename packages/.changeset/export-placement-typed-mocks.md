---
'@brutalway/oxlint-config-typescript': minor
---

`export-placement` accepts an exported typed mock function with an implementation (`export const sendMock = vi.fn<typeof send>(() => ...)`, same with `jest.fn`): it holds behaviour, not a config value. Only a call to `jest.fn` or `vi.fn` with exactly one type argument and exactly one argument is allowed, so a bare `vi.fn()` or an untyped mock stays reported.
