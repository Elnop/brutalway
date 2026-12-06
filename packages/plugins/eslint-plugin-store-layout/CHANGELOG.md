# @brutalkit/eslint-plugin-store-layout

## 0.1.5

### Patch Changes

- f02c619: @oxlint/plugins 1.96, tested against oxlint 1.96: the two must stay on the same version, or the Rule types of rule tests no longer match

## 0.1.4

### Patch Changes

- 282f7b3: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.1.3

### Patch Changes

- 548743b: The repository moved to Elnop/elnop-tooling: homepage, bugs and repository URLs follow.

## 0.1.2

### Patch Changes

- New style rules tried in ft_linear_regression: one way to write type members, accessibility, loops, regexes and matchers, `onX` callback props and `useX.ts` hook files. Each config is typed as `OxlintConfig`, so a project with `exactOptionalPropertyTypes` can extend it. `check-tree` applies the `styles/` rule to components, orchestrators, presenters, hooks, types, configs, stores and lib files: one file stays at the root, two or more go in the kind's folder. `oxlint-config-typescript` refuses `xConfig.tsx` files.

## 0.1.1

### Patch Changes

- Bundle the shared helpers into the plugin, so it no longer depends on `@elnop/lint-utils`.
