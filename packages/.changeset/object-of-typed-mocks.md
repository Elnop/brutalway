---
'@brutalway/oxlint-config-typescript': minor
'@brutalway/oxlint-config-testing': patch
---

`export-placement` accepts an exported object whose members are typed mock calls (`{ send: jest.fn<typeof Real.api.send>() } satisfies typeof Real.api`, `vi.fn` too, one type argument and zero or one argument): such an object holds a function member. An object of untyped `jest.fn()` stays rejected. `oxlint-config-testing` already accepts this object form in a double, and a fixture now covers the one with no implementation.
