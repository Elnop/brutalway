# @brutalway/oxlint-config-node

## 0.5.1

### Patch Changes

- 482a9cb: The peer range on `@brutalway/oxlint-config-typescript` now accepts 0.18.0.

## 0.5.0

### Minor Changes

- 7a3f5fc: BREAKING: the exported entry `nodeConfig` is now `nodePreset`, in `src/nodePreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.

### Patch Changes

- Updated dependencies [7a3f5fc]
  - @brutalway/oxlint-config-typescript@0.18.0

## 0.4.7

### Patch Changes

- Accept `@brutalway/oxlint-config-typescript` 0.17.x in the peer range.

## 0.4.6

### Patch Changes

- 3effc2b: Accept `@brutalway/oxlint-config-typescript` 0.16.x in the peer range.

## 0.4.5

### Patch Changes

- The peer range of `@brutalway/oxlint-config-typescript` accepts 0.15.

## 0.4.4

### Patch Changes

- The peer range of `@brutalway/oxlint-config-typescript` accepts 0.13 and 0.14.

## 0.4.3

### Patch Changes

- 4cd390d: Unit tests move to test/unit, mirroring src; latest @brutalway tools
- Updated dependencies [4cd390d]
  - @brutalway/oxlint-config-typescript@0.12.2

## 0.4.2

### Patch Changes

- dc9f249: Accept @brutalway/oxlint-config-typescript 0.12 as a peer

## 0.4.1

### Patch Changes

- 972395f: The typescript config peer range starts at 0.11.1, the first version where the brutal level has no file line cap.

## 0.4.0

### Minor Changes

- cf76eca: `nodeConfig` no longer includes the TypeScript base. List `typescriptConfig()` from `@brutalway/oxlint-config-typescript`, which now takes a rigor level, before it in `extends`: `extends: [typescriptConfig(), nodeConfig]`. `@brutalway/oxlint-config-typescript` becomes a peer dependency (`^0.11.0`).

## 0.3.3

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.
- Updated dependencies [0d60dbd]
  - @brutalway/oxlint-config-typescript@0.10.1

## 0.3.2

### Patch Changes

- 8efcf1b: Depends on `@brutalway/oxlint-config-typescript` ^0.10.0. A project that adds the `line-width` config of that package next to this one needs both on the same version: with two copies, oxlint fails with "Plugin name 'sonarjs' is already registered". Update this package with the others, nothing else to do.

## 0.3.1

### Patch Changes

- ae7b854: `@brutalway/oxlint-config-typescript` goes from `^0.8.0` to `^0.9.0` and `@brutalway/oxlint-config-react` from `^0.5.0` to `^0.6.0`, so a project that extends react-vite, next or react-native gets the overrides of `test/e2e/**`.

## 0.3.0

### Minor Changes

- 7966823: `@brutalway/oxlint-config-typescript` goes from `^0.6.0` to `^0.8.0`, which brings two of its rules:

  - `export default` is rejected, except in the files a tool loads by their default export (`*.config.ts`, `plugin.ts`, `.d.ts` files, `fixtures/`)
  - no orchestrator (`XContainer.tsx`, `XLayout.tsx`, `XPage.tsx`) and no `xRoutes.ts` in a `shared/`, at any depth, instead of under `shared-features/`. This follows the single `shared/` split into slices of `@brutalway/dependency-cruiser-config` 0.10.0 and `@brutalway/check-tree` 0.8.0

## 0.2.1

### Patch Changes

- Updated dependencies [c438506]
- Updated dependencies [13485ca]
- Updated dependencies [11f6d20]
  - @brutalway/oxlint-config-typescript@0.6.0

## 0.2.0

### Minor Changes

- 78d304c: New package `@brutalway/oxlint-config-node`: the TypeScript base plus the `#src/` alias instead of relative imports and `fetch` only in `xClient.ts` files. `@brutalway/oxlint-config-fastify` now extends it instead of repeating those rules.

### Patch Changes

- Updated dependencies [5aad351]
- Updated dependencies [f1b60f3]
- Updated dependencies [0b57e92]
  - @brutalway/oxlint-config-typescript@0.5.0
