# Working on this project

A React Native + Expo (Expo Router) + TypeScript app where every convention is checked by a tool. `docs/reference/layout.md` explains the layout, `docs/concepts/architecture.md` the patterns it follows and `docs/reference/verifications.md` each rule with the tool that enforces it.

## Before calling a change done

Run `npm run check`: `brutal-check` runs every check that `docs/reference/verifications.md` describes and names the ones that failed. Each message says what to change. Then run `npm test`.

## Conventions worth knowing first

- `src/app/` is the app layer: the Expo Router routes in `src/app/` compose the features, the members of domains included, and import nothing else (the page frame and the themed stack live in `src/features/page-layout/`), the `features/` folder of `src/` holds one folder per feature, `domains/` one folder per domain (features that share code with each other and with nobody else, around a private `shared/`), and `shared/features/` one folder per shared feature, for the code several features use. The todo example is the domain `src/domains/todos/`. Each layer only imports the layers below it, a feature never imports another feature, and a file of a shared feature that a single feature uses moves into it.
- A component is either an orchestrator (`XContainer`, `XLayout`, `XPage`), which composes presenters and is the only kind that may read state through hooks, or a presenter that only gets props. `src/app/` imports the orchestrators of a feature, never its presenters.
- Every visible string goes through `t()`, with its English text in the `locales/en/` folder of its feature.
- Styles go in a `StyleSheet.create` next to their component, and every color, size and font comes from `THEME` in `src/shared/features/theme/ThemeConfig.ts`.
- A unit test sits in `test/unit/`, at the path of its source under `src/`, and imports from `src/` at runtime only that source, plus value kinds (`xConfig.ts`, `xTypes.ts`, `xKeys.ts`, `xError.ts`, which import only types, other value kinds and `.json`). To keep a unit test on its own source, replace a collaborator with a double: a file of `test/support/mocks/` at the path of its source, starting with `import type * as Real from '@/<path>'` and exporting `jest.fn<typeof Real.x>(...)` (or a function declaration followed by `x satisfies typeof Real.x`), wired with `jest.mock('@/<path>.ts', () => require('@test-support/mocks/<path>.ts'))`. A test drives it through `jest.mocked(x)` imported from `@test-support/mocks/<path>`; mock calls are cleared before each test but implementations are kept, so each test (or the `beforeEach` of its file) configures the double it uses, and the double has no default implementation. An automock, an inline factory and `jest.requireActual` of a `src/` path are rejected. A thin adapter gets no double: mock what it wraps (`expo-haptics`, `react-native-toast-message`) and assert on the effect, not on the adapter. A test that drives a source file with its real direct dependencies goes in `test/integration/`, at the path of the entry it drives (see `useTodoList.test.ts`). A helper that several tests share goes in `test/support/` and is imported through `@test-support/`: code in `src/` that only a test uses fails `knip --production`.
- `jest.setup.ts` follows the rules of `test/support/`: it imports no runtime code of `src/`. It builds the i18next instance from npm with `I18N_OPTIONS` of `src/I18nConfig.ts`, a value kind that `createI18n` uses too, instead of calling `createI18n`, and mocks AsyncStorage with the module of the package.
- No comments, no relative imports (`@/` instead), no `index.ts` and no `export default` outside the route files and the configs.

## Updating from the template

`.brutalway.json` records how create-brutal made this project: never edit it. `npx create-brutal@latest update` merges the changes of the template into the working tree. Resolve the conflicts it leaves like any git conflict, then run `npm install` and `npm run check`.

## When a brutalway tool gets in the way

The checks, their configs and this template come from [brutalway](https://github.com/Elnop/brutalway). When one of them rejects valid code, misses a case it should catch, crashes, or prints a message that does not say what to change, do not work around it in silence with an `oxlint-disable` or a rule turned off. Tell the user what you ran into and offer to report it upstream. Do the same when you see how a rule, a message or the template could be better.

- An issue, through the form that fits: [bug](https://github.com/Elnop/brutalway/issues/new?template=bug.yml), [rule or convention](https://github.com/Elnop/brutalway/issues/new?template=rule.yml) or [template](https://github.com/Elnop/brutalway/issues/new?template=template.yml). Give the package and its version from `package.json`, the smallest code that shows the problem, the message, and what you expected.
- A pull request on brutalway, when the fix is small and clear.

Write the draft and wait for the user's go-ahead before opening anything. `gh issue create --repo Elnop/brutalway --web` then opens the form in the browser.
