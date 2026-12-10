---
'template-package': minor
---

The package template follows the test folders: it pins dependency-cruiser-config 0.17.0, check-tree 0.20.0 and oxlint-config-testing 0.1.0, extends `testingConfig`, adds the `#test-support/*` import, runs `test/integration/` next to `test/unit/`, and shows a double (`test/support/mocks/`, wired with `mock.module` and `--experimental-test-module-mocks`) in the unit tests of `addTodo` and `completeTodo`, whose tests on a real file move to `test/integration/`. A project that updates takes these changes with `npx create-brutal@latest update`, then fixes what `npm run check` reports.
