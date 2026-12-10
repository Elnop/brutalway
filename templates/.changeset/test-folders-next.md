---
'template-next': minor
---

The Next template follows the test folders: it pins dependency-cruiser-config 0.17.0, check-tree 0.20.0 and oxlint-config-testing 0.1.0, extends `testingConfig`, runs `test/integration/` next to `test/unit/`, and shows a double (`test/support/mocks/`), an integration test and a unit test of an orchestrator. `vitest.setup.ts` no longer imports `createI18n`: it builds i18next from npm with the `I18N_OPTIONS` of `src/app/I18nConfig.ts`, a value kind that `createI18n` shares. A project that updates takes these changes with `npx create-brutal@latest update`, then fixes what `npm run check` reports.
