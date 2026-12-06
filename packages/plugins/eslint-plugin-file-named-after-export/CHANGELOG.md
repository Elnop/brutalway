# @brutalkit/eslint-plugin-file-named-after-export

## 0.2.4

### Patch Changes

- f02c619: @oxlint/plugins 1.96, tested against oxlint 1.96: the two must stay on the same version, or the Rule types of rule tests no longer match

## 0.2.3

### Patch Changes

- 282f7b3: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.2.2

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.

## 0.2.1

### Patch Changes

- ab3b66c: A platform variant keeps the name of its base: `useMediaSession.web.ts` exporting `useMediaSession` is no longer reported. The `platforms` option lists the suffixes to strip, `web`, `ios`, `android` and `native` by default.

## 0.2.0

### Minor Changes

- 4ccbc63: A named default export (`export default function price() {}`, `export default class Price {}`) counts as a named export: `formatPrice.ts` holding only one is reported with `rename formatPrice to price`. Anonymous default exports are not checked, and a file with one named export and a named default export has two exports, so it is not reported.

## 0.1.2

### Patch Changes

- 548743b: The repository moved to Elnop/elnop-tooling: homepage, bugs and repository URLs follow.

## 0.1.1

### Patch Changes

- Bundle the shared helpers into the plugin, so it no longer depends on `@elnop/lint-utils`.
