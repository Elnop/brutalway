# @brutalkit/oxlint-config-zustand

## 0.5.1

### Patch Changes

- 482a9cb: The peer range on `@brutalway/oxlint-config-typescript` now accepts 0.18.0.

## 0.5.0

### Minor Changes

- 7a3f5fc: BREAKING: the exported entry `zustandConfig` is now `zustandPreset`, in `src/zustandPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.

### Patch Changes

- Updated dependencies [7a3f5fc]
  - @brutalway/oxlint-config-typescript@0.18.0

## 0.4.10

### Patch Changes

- Accept `@brutalway/oxlint-config-typescript` 0.17.x in the peer range.

## 0.4.9

### Patch Changes

- 3effc2b: Accept `@brutalway/oxlint-config-typescript` 0.16.x in the peer range.

## 0.4.8

### Patch Changes

- bb3d370: Say that a type describing a class is an object `type` it implements, not an `interface`, which the config refuses.
- Updated dependencies [bb3d370]
  - @brutalway/oxlint-config-typescript@0.15.3

## 0.4.7

### Patch Changes

- ddaa349: The `export-placement` message of a store file says that a type describing a class goes in the types file as an interface of its shape, which the class implements.
- Updated dependencies [ddaa349]
  - @brutalway/oxlint-config-typescript@0.15.2

## 0.4.6

### Patch Changes

- The peer range of `@brutalway/oxlint-config-typescript` accepts 0.15.

## 0.4.5

### Patch Changes

- The peer range of `@brutalway/oxlint-config-typescript` accepts 0.13 and 0.14.

## 0.4.4

### Patch Changes

- 4cd390d: Unit tests move to test/unit, mirroring src; latest @brutalway tools
- Updated dependencies [4cd390d]
- Updated dependencies [282f7b3]
  - @brutalway/oxlint-config-typescript@0.12.2
  - @brutalway/eslint-plugin-store-layout@0.1.4

## 0.4.3

### Patch Changes

- dc9f249: Accept @brutalway/oxlint-config-typescript 0.12 as a peer

## 0.4.2

### Patch Changes

- 972395f: The typescript config peer range starts at 0.11.1, the first version where the brutal level has no file line cap.

## 0.4.1

### Patch Changes

- 48bfffc: The README says what happens without `typescriptConfig()` listed first in `extends`.
- Updated dependencies [788ea85]
  - @brutalway/oxlint-config-typescript@0.11.2

## 0.4.0

### Minor Changes

- 3c99111: `zustandConfig` no longer includes the TypeScript base. List `typescriptConfig()` from `@brutalway/oxlint-config-typescript`, which now takes a rigor level, before it in `extends`. `@brutalway/oxlint-config-typescript` becomes a peer dependency (`^0.11.0`).

## 0.3.4

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.
- Updated dependencies [0d60dbd]
  - @brutalway/oxlint-config-typescript@0.10.1

## 0.3.3

### Patch Changes

- 8efcf1b: Depends on `@brutalway/oxlint-config-typescript` ^0.10.0. A project that adds the `line-width` config of that package next to this one needs both on the same version: with two copies, oxlint fails with "Plugin name 'sonarjs' is already registered". Update this package with the others, nothing else to do.

## 0.3.2

### Patch Changes

- ae7b854: `@brutalway/oxlint-config-typescript` goes from `^0.8.0` to `^0.9.0` and `@brutalway/oxlint-config-react` from `^0.5.0` to `^0.6.0`, so a project that extends react-vite, next or react-native gets the overrides of `test/e2e/**`.

## 0.3.1

### Patch Changes

- 98f97a7: A store hook takes a selector: `useStore(xStore)` with a single argument and `useXStore()` without one are reported, since the component would re-render on every change of the store.
- Updated dependencies [75ff7d8]
  - @brutalway/oxlint-config-typescript@0.8.3

## 0.3.0

### Minor Changes

- 7966823: `@brutalway/oxlint-config-typescript` goes from `^0.6.0` to `^0.8.0`, which brings two of its rules:

  - `export default` is rejected, except in the files a tool loads by their default export (`*.config.ts`, `plugin.ts`, `.d.ts` files, `fixtures/`)
  - no orchestrator (`XContainer.tsx`, `XLayout.tsx`, `XPage.tsx`) and no `xRoutes.ts` in a `shared/`, at any depth, instead of under `shared-features/`. This follows the single `shared/` split into slices of `@brutalway/dependency-cruiser-config` 0.10.0 and `@brutalway/check-tree` 0.8.0

## 0.2.5

### Patch Changes

- Updated dependencies [c438506]
- Updated dependencies [13485ca]
- Updated dependencies [11f6d20]
  - @brutalway/oxlint-config-typescript@0.6.0

## 0.2.4

### Patch Changes

- Updated dependencies [5aad351]
- Updated dependencies [f1b60f3]
- Updated dependencies [0b57e92]
  - @brutalway/oxlint-config-typescript@0.5.0

## 0.2.3

### Patch Changes

- Updated dependencies [abcac8c]
  - @elnop/oxlint-config-typescript@0.4.0

## 0.2.2

### Patch Changes

- 548743b: The repository moved to Elnop/elnop-tooling: homepage, bugs and repository URLs follow.
- Updated dependencies [548743b]
  - @elnop/oxlint-config-typescript@0.3.1
  - @elnop/eslint-plugin-store-layout@0.1.3

## 0.2.1

### Patch Changes

- New style rules tried in ft_linear_regression: one way to write type members, accessibility, loops, regexes and matchers, `onX` callback props and `useX.ts` hook files. Each config is typed as `OxlintConfig`, so a project with `exactOptionalPropertyTypes` can extend it. `check-tree` applies the `styles/` rule to components, orchestrators, presenters, hooks, types, configs, stores and lib files: one file stays at the root, two or more go in the kind's folder. `oxlint-config-typescript` refuses `xConfig.tsx` files.
- Updated dependencies
  - @elnop/oxlint-config-typescript@0.3.0
  - @elnop/eslint-plugin-store-layout@0.1.2

## 0.2.0

### Minor Changes

- An `xSelectors.ts` file only exports functions named `selectX`.

### Patch Changes

- Updated dependencies
  - @elnop/oxlint-config-typescript@0.2.0
