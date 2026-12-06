# @brutalway/lint-utils

## 0.2.3

### Patch Changes

- f02c619: @oxlint/plugins 1.96, tested against oxlint 1.96: the two must stay on the same version, or the Rule types of rule tests no longer match

## 0.2.2

### Patch Changes

- 282f7b3: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.2.1

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.

## 0.2.0

### Minor Changes

- 8cb6d4a: The oklab conversion, the color distance and the cached reading of the color tokens move here from `@brutalway/color-utils`, which is removed. The package is now published to npm.
