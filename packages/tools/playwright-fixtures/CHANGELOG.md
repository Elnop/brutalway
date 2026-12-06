# @brutalkit/playwright-fixtures

## 0.2.2

### Patch Changes

- f28c7ea: `axeViolations` switches off CSS transitions and animations before it analyses the page, so a button that fades in while the data arrives is read in its final colors instead of failing color-contrast halfway through the transition.

## 0.2.1

### Patch Changes

- 460bb1f: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.2.0

### Minor Changes

- 9f58866: `test` from `@brutalway/playwright-fixtures` also fails when the browser reports a violation of the page's Content Security Policy. The CLI formats every `tsconfig*.json` of the project the way Prettier does after its edits, as it already did for `knip.json`, since an option can make a list fit on one line again.

## 0.1.0

### Minor Changes

- 56103f8: First release: tsconfig, Prettier, dependency-cruiser and alint configs, Playwright fixtures and the Claude Code agent hook, moved out of the elnop-stacks templates so they share one copy.
