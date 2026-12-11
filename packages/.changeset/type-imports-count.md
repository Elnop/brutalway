---
'@brutalway/dependency-cruiser-config': minor
---

A type-only import counts for every architecture rule, `no-circular` and the reachability of `presenters-are-pure` included, whatever the parser: the config sets `tsPreCompilationDeps: true`, so the default parser sees the type-only imports that `parser: 'swc'` always emits. Only `unit-test-own-source` and `test-support-no-src-runtime` still let types through. `value-kinds-are-leaves` now rejects a type import of a runtime file of `src/` (a type of an `xSchemas.ts` and of an npm package stays allowed, and `value-kinds-only-type-schemas` rejects the runtime import of a Schemas file). `presenters-are-pure` follows the chain to `xStore.ts` and `xClient.ts` files of `src/`, and the new `presenters-no-state-libraries` rejects a direct import of `zustand` or `@tanstack/react-query` in a presenter.
