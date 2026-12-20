# @brutalkit/oxlint-config-node-test

## 0.2.0

### Minor Changes

- 7a3f5fc: BREAKING: the exported entry `nodeTestConfig` is now `nodeTestPreset`, in `src/nodeTestPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.

## 0.1.1

### Patch Changes

- 4cd390d: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.1.0

### Minor Changes

- 6e9d843: New `@elnop/oxlint-config-fastify` (env read in xEnv.ts, no decorate, async handlers return, Zod schemas in xSchemas.ts, no route under shared-features/) and `@elnop/oxlint-config-node-test` (it() inside describe() from node:test, node:assert/strict). The React config rejects orchestrators under shared-features/.
