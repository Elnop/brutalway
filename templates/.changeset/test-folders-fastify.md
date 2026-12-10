---
'template-fastify': minor
---

The Fastify template follows the test folders: it pins dependency-cruiser-config 0.17.0, check-tree 0.20.0 and oxlint-config-testing 0.1.0, extends `testingConfig`, runs `test/integration/` next to `test/unit/`, and shows a double (`test/support/mocks/`, wired with `mock.module` and `--experimental-test-module-mocks`), service integration tests and route tests on typed fakes. `src/app/AppConfig.ts` assembled the app, so it is no longer a `*Config.ts`: it is `src/app/appFeatures.ts`, which exports the function `appFeatures()`. `test/support/memoryTodos.ts` is replaced by `test/support/fakeTodoServices.ts`. A project that updates takes these changes with `npx create-brutal@latest update`, then fixes what `npm run check` reports.
