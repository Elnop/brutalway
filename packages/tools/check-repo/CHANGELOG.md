# @brutalway/check-repo

## 0.1.4

### Patch Changes

- 4cd390d: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.1.3

### Patch Changes

- 460bb1f: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.1.2

### Patch Changes

- d4157fd: The README follows the layout of the other checkers: Usage, Reference and Why

## 0.1.1

### Patch Changes

- 5bf8a59: check-repo works outside a git repository: it checks every file outside node_modules and .git instead of failing

## 0.1.0

### Minor Changes

- a834392: check-repo is a new checker: it fails when a dependency of a tracked `package.json` is not pinned to an exact version; it replaces `@brutalway/alint-config`'s `exact-dependency-versions`. It reads every `package.json` git tracks or would commit, and checks `dependencies` and `devDependencies`, or the `dependencyTypes` of its `check-repo` key. Known violations (`--write-known-violations`, `--shrink-known-violations`, `.check-repo-known-violations.json`) keep an existing project passing while it pins its versions, and the `ignore` setting records permanent exceptions per `package.json` or per dependency.
