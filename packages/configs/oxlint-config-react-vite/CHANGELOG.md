# @brutalkit/oxlint-config-react-vite

## 0.8.1

### Patch Changes

- 482a9cb: The peer range on `@brutalway/oxlint-config-typescript` now accepts 0.18.0, and the dependencies on sibling presets point at the releases that export the `*Preset` names.
- Updated dependencies [482a9cb]
- Updated dependencies [482a9cb]
  - @brutalway/oxlint-config-react@0.8.1
  - @brutalway/oxlint-config-zustand@0.5.1

## 0.8.0

### Minor Changes

- 7a3f5fc: BREAKING: the exported entry `reactViteConfig` is now `reactVitePreset`, in `src/reactVitePreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.

### Patch Changes

- Updated dependencies [7a3f5fc]
- Updated dependencies [7a3f5fc]
- Updated dependencies [7a3f5fc]
- Updated dependencies [7a3f5fc]
  - @brutalway/oxlint-config-react@0.8.0
  - @brutalway/oxlint-config-typescript@0.18.0
  - @brutalway/oxlint-config-vitest@0.3.0
  - @brutalway/oxlint-config-zustand@0.5.0

## 0.7.8

### Patch Changes

- Accept `@brutalway/oxlint-config-typescript` 0.17.x in the peer range.
- Updated dependencies
  - @brutalway/oxlint-config-react@0.7.8
  - @brutalway/oxlint-config-zustand@0.4.10

## 0.7.7

### Patch Changes

- 3effc2b: Accept `@brutalway/oxlint-config-typescript` 0.16.x in the peer range.
- Updated dependencies [3effc2b]
  - @brutalway/oxlint-config-react@0.7.7
  - @brutalway/oxlint-config-zustand@0.4.9

## 0.7.6

### Patch Changes

- The peer range of `@brutalway/oxlint-config-typescript` accepts 0.15.
- Updated dependencies
  - @brutalway/oxlint-config-react@0.7.6
  - @brutalway/oxlint-config-zustand@0.4.6

## 0.7.5

### Patch Changes

- The peer range of `@brutalway/oxlint-config-typescript` accepts 0.13 and 0.14.
- Updated dependencies
  - @brutalway/oxlint-config-react@0.7.5
  - @brutalway/oxlint-config-zustand@0.4.5

## 0.7.4

### Patch Changes

- 4cd390d: Unit tests move to test/unit, mirroring src; latest @brutalway tools
- Updated dependencies [4cd390d]
  - @brutalway/oxlint-config-react@0.7.4
  - @brutalway/oxlint-config-typescript@0.12.2
  - @brutalway/oxlint-config-vitest@0.2.3
  - @brutalway/oxlint-config-zustand@0.4.4

## 0.7.3

### Patch Changes

- dc9f249: Accept @brutalway/oxlint-config-typescript 0.12 as a peer
- Updated dependencies [dc9f249]
  - @brutalway/oxlint-config-react@0.7.3
  - @brutalway/oxlint-config-zustand@0.4.3

## 0.7.2

### Patch Changes

- 972395f: The typescript config peer range starts at 0.11.1, the first version where the brutal level has no file line cap.
- Updated dependencies [972395f]
- Updated dependencies [972395f]
  - @brutalway/oxlint-config-react@0.7.2
  - @brutalway/oxlint-config-zustand@0.4.2

## 0.7.1

### Patch Changes

- 48bfffc: The README says what happens without `typescriptConfig()` listed first in `extends`.
- Updated dependencies [48bfffc]
- Updated dependencies [788ea85]
- Updated dependencies [48bfffc]
- Updated dependencies [48bfffc]
  - @brutalway/oxlint-config-react@0.7.1
  - @brutalway/oxlint-config-typescript@0.11.2
  - @brutalway/oxlint-config-vitest@0.2.2
  - @brutalway/oxlint-config-zustand@0.4.1

## 0.7.0

### Minor Changes

- 1983946: `reactViteConfig` is built on the new versions of the configs it extends, which no longer include the TypeScript base. List `typescriptConfig()` from `@brutalway/oxlint-config-typescript`, which now takes a rigor level, before it in `extends`. `@brutalway/oxlint-config-typescript` becomes a peer dependency (`^0.11.0`).

## 0.6.1

### Patch Changes

- ae7b854: `@brutalway/oxlint-config-typescript` goes from `^0.8.0` to `^0.9.0` and `@brutalway/oxlint-config-react` from `^0.5.0` to `^0.6.0`, so a project that extends react-vite, next or react-native gets the overrides of `test/e2e/**`.
- Updated dependencies [ae7b854]
  - @brutalway/oxlint-config-react@0.6.1
  - @brutalway/oxlint-config-zustand@0.3.2

## 0.6.0

### Minor Changes

- 1371ca6: The end-to-end tests move from `e2e/` to `test/e2e/`, next to `test/unit/` and `test/support/`. The overrides that relax the naming, placement, length and component rules for them, and the `node` env of next and react-vite, now apply to `test/e2e/**` and no longer to `e2e/**`. Move the folder with `git mv e2e test/e2e` and point `testDir` of `playwright.config.ts` at it.

### Patch Changes

- Updated dependencies [1371ca6]
  - @brutalway/oxlint-config-react@0.6.0

## 0.5.0

### Minor Changes

- f38543b: `@brutalway/oxlint-config-react-vite`, `-next` and `-react-native` move to `@brutalway/oxlint-config-react` `^0.5.0` and `@brutalway/oxlint-config-zustand` `^0.3.0`, and `@brutalway/oxlint-config-fastify` to `@brutalway/oxlint-config-node` `^0.3.0`. They all reach `@brutalway/oxlint-config-typescript` 0.8.0:

  - `export default` is rejected, except in the files a tool loads by their default export and the files the framework names (`src/app/` on next and react-native)
  - no orchestrator (`XContainer.tsx`, `XLayout.tsx`, `XPage.tsx`) and no `xRoutes.ts` in a `shared/`, at any depth, instead of under `shared-features/`

## 0.4.2

### Patch Changes

- Updated dependencies [f1b60f3]
- Updated dependencies [0b57e92]
  - @brutalway/oxlint-config-react@0.4.0
  - @brutalway/oxlint-config-zustand@0.2.4

## 0.4.1

### Patch Changes

- abcac8c: The file-name blocklist now lives only in the TypeScript base, which also rejects orchestrators and routes under `shared-features/`. In `@elnop/oxlint-config-react-vite`, the base extended through the zustand config replaced the React config's blocklist, so `XContainer.tsx` files under `shared-features/` went unreported.
- Updated dependencies [abcac8c]
  - @elnop/oxlint-config-react@0.3.1
  - @elnop/oxlint-config-zustand@0.2.3

## 0.4.0

### Minor Changes

- 6e9d843: New `@elnop/oxlint-config-fastify` (env read in xEnv.ts, no decorate, async handlers return, Zod schemas in xSchemas.ts, no route under shared-features/) and `@elnop/oxlint-config-node-test` (it() inside describe() from node:test, node:assert/strict). The React config rejects orchestrators under shared-features/.

### Patch Changes

- Updated dependencies [6e9d843]
  - @elnop/oxlint-config-react@0.3.0

## 0.3.1

### Patch Changes

- 548743b: The repository moved to Elnop/elnop-tooling: homepage, bugs and repository URLs follow.
- Updated dependencies [548743b]
  - @elnop/oxlint-config-react@0.2.1
  - @elnop/oxlint-config-vitest@0.2.1
  - @elnop/oxlint-config-zustand@0.2.2

## 0.3.0

### Minor Changes

- New style rules tried in ft_linear_regression: one way to write type members, accessibility, loops, regexes and matchers, `onX` callback props and `useX.ts` hook files. Each config is typed as `OxlintConfig`, so a project with `exactOptionalPropertyTypes` can extend it. `check-tree` applies the `styles/` rule to components, orchestrators, presenters, hooks, types, configs, stores and lib files: one file stays at the root, two or more go in the kind's folder. `oxlint-config-typescript` refuses `xConfig.tsx` files.

### Patch Changes

- Updated dependencies
  - @elnop/oxlint-config-react@0.2.0
  - @elnop/oxlint-config-vitest@0.2.0
  - @elnop/oxlint-config-zustand@0.2.1

## 0.2.0

### Minor Changes

- Extends the new `@elnop/oxlint-config-vitest`.

### Patch Changes

- Updated dependencies
  - @elnop/oxlint-config-zustand@0.2.0
  - @elnop/oxlint-config-react@0.1.2
