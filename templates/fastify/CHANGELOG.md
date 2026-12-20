# template-fastify

## 0.18.1

### Patch Changes

- e44f852: Use the `*Preset` exports of the oxlint configs in `oxlint.config.ts` and bump the `@brutalway/oxlint-config-*` pins to the releases that export them.

## 0.18.0

### Minor Changes

- afae28d: Hold the API title in a constant used by the OpenAPI and Swagger UI options

## 0.17.0

### Minor Changes

- f59b506: Indent with tabs: bump `@brutalway/prettier-config` to 0.4.0, `@brutalway/oxlint-config-typescript` to 0.16.0 and `@brutalway/check-tree` to 0.21.0, reformat the sources with tabs and ship an `.editorconfig`.

## 0.16.2

### Patch Changes

- c44392c: Pin oxlint-config-typescript 0.15.0, oxlint-config-testing 0.3.1 and dependency-cruiser-config 0.18.0; the types of the app and of the services are written explicitly, since a value kind no longer imports a runtime file even as a type.

## 0.16.1

### Patch Changes

- ab4b9ca: Use @brutalway/check-secrets 0.2.0, which keeps gitleaks in the user cache folder so `deps` no longer fails when it walks node_modules.

## 0.16.0

### Minor Changes

- 3c06025: The Fastify template follows the test folders: it pins dependency-cruiser-config 0.17.0, check-tree 0.20.0 and oxlint-config-testing 0.1.0, extends `testingConfig`, runs `test/integration/` next to `test/unit/`, and shows a double (`test/support/mocks/`, wired with `mock.module` and `--experimental-test-module-mocks`), service integration tests and route tests on typed fakes. `src/app/AppConfig.ts` assembled the app, so it is no longer a `*Config.ts`: it is `src/app/appFeatures.ts`, which exports the function `appFeatures()`. `test/support/memoryTodos.ts` is replaced by `test/support/fakeTodoServices.ts`. A project that updates takes these changes with `npx create-brutal@latest update`, then fixes what `npm run check` reports.

## 0.15.2

### Patch Changes

- 94f4b7d: The `deps` script reads `test` as the glob `"@(test)"`, which depcruise accepts without a match: a project with no `test/` folder (no example, no e2e) passes `npm run deps`, and a `test/` added later is cruised without editing the script. The globs of the scripts are in double quotes, which sh and Windows cmd.exe both read the same way.

## 0.15.1

### Patch Changes

- 6b9527a: Pins @brutalway/dependency-cruiser-config 0.16.0, whose rule feature-shared-private keeps the shared/ of a feature private to it, and @brutalway/check-tree 0.19.1.

## 0.15.0

### Minor Changes

- 562fc64: The todo example is the domain `src/domains/todos/`, with `todo-list` and `todo-stats` as members and its shared feature in `shared/features/todos/` of the domain. The environment reader moves to `src/shared/features/env/`. The template pins `@brutalway/check-tree` 0.19.0 and `@brutalway/dependency-cruiser-config` 0.15.0, whose layout names `shared/features/` and `domains/`.

## 0.14.5

### Patch Changes

- de3dd3b: Dependency updates: next 16.5, expo 58.1, react 19.3.1, i18next 27.2 and react-i18next 18.0.3, @fastify/swagger 9.9.5 and @fastify/swagger-ui 6.1.5, plus knip 6.51 and the other tooling bumps.

## 0.14.4

### Patch Changes

- 6c530f4: knip 6.50, which reports an `imports` entry that nothing imports through: template-package no longer declares `#test-support/*` before it has a `test/support/` helper, and its docs say to add the entry with the first helper.

## 0.14.3

### Patch Changes

- 47c16e7: `deps` scans `src` and `test` without walking `node_modules`, which could fail while check-secrets installs gitleaks.

## 0.14.2

### Patch Changes

- 3e2ea01: The templates use the latest @brutalway configs and checkers, including @brutalway/oxlint-config-typescript 0.12.1.

## 0.14.1

### Patch Changes

- 1bf72dd: The templates use @brutalway/check-repo 0.1.1, which works without git, and @brutalway/check-doc-links 0.3.1.

## 0.14.0

### Minor Changes

- 37ead2b: The `repo` step runs check-repo, and doc links, anchors and cited paths are checked by check-doc-links (`docLinks.pathPrefixes`); alint is gone, so `npm ci` no longer downloads a binary. An existing project: run `npx create-brutal@latest update`, then see [Upgrade brutalway](https://github.com/Elnop/brutalway/blob/main/docs/guides/upgrade.md).

  The verifications reference says check-repo's folder rule applies to `check-repo.allowedSubfolders`, and that `configs/` holds `*Config.test.ts` tests too.

## 0.13.0

### Minor Changes

- 4cd924c: The lint config calls `typescriptConfig()` from `@brutalway/oxlint-config-typescript` first in `extends`, which now takes a rigor level (Brutal by default, the limits the template had). The line width, a part of Brutal, no longer comes from `lineWidthConfig`.

## 0.12.3

### Patch Changes

- 0d60dbd: The SQL of the todos table moves to `src/shared/todos/TodosSqlConfig.ts`, so no line of the template goes over 100 columns.

## 0.12.2

### Patch Changes

- 64b4085: `@brutalway/check-tree` 0.16.0, which knows the `locales` folder.

## 0.12.1

### Patch Changes

- ac61248: The example todo `Run npm run check` becomes `Run the checks`, so the example names no package manager. `playwright.config.ts` starts `vite preview` or `next start` without `npx`. Each options page describes `--package-manager` and `--[no-]unit-tests`.

## 0.12.0

### Minor Changes

- 8643750: The tests move out of `src/` into `test/`: `test/unit/` holds the unit and component tests at the path of their source, `test/e2e/` the Playwright specs of vite and next, and `test/support/` the helpers they share, where `test-utils/` was. The aliases follow: `@test-support/` and `@test-e2e/` on the front-end stacks, `#test-support/*` on fastify and package. check-tree 0.15.0 keeps `test/unit/` a mirror of `src/`, and `npx check-tree src --fix` moves the tests whose source moved. dependency-cruiser-config 0.14.0 adds `unit-test-own-source`: a unit test imports from `src/` its own source and `xConfig.ts` or `xTypes.ts` files only, so the `I18nProvider` tests read their expected title from `locales/`, and the fastify route tests get their service from `test/support/memoryTodos.ts`. `tsconfig.app.json`, `.jscpd.json` and `knip.json` no longer leave the tests out of `src/`.

## 0.11.4

### Patch Changes

- 458b452: The templates use dependency-cruiser-config 0.13.0 and, on react-native, oxlint-config-react-native 0.3.3. The docs name `analyticsTracker.ts` for the analytics option and the `QueryProvider` of the server-state option.

## 0.11.3

### Patch Changes

- ce1d3e9: The templates use @brutalway/check 0.3.0, which runs the checks at the same time, @brutalway/check-exceptions 0.2.1, where `newRules` lets a first `.gitleaksignore` land, and @brutalway/check-secrets 0.1.1.

## 0.11.2

### Patch Changes

- 8067f38: The templates use the new rules from music-room: `@ts-ignore`, `@ts-nocheck` and `new Function` are refused, a store is read with a selector, an orchestrator reads server data through a hook, `src/app/` imports the orchestrators of a feature, and on react-native colors are checked anywhere outside the theme, `fontWeight` is refused and AsyncStorage lives in an `xStorage.ts`. The react-native page frame is `src/features/page-layout/PageLayout.tsx`, and the todos are persisted through `src/shared/todos/lib/todosStorage.ts`.

## 0.11.1

### Patch Changes

- bc81a86: The templates use check-tree 0.14.1, whose single-consumer message says to move the file with the tests that import it, and oxlint-config-typescript 0.8.1, which accepts nested key factories and lets `logger.ts` use the console.

## 0.11.0

### Minor Changes

- 41af151: `npm run check` is `brutal-check` (`@brutalway/check`), which runs one script per check in a fixed order, keeps going after a failure and names the ones that failed. `format:check`, `repo`, `unused`, `secrets` and `exceptions` are new scripts. AGENTS.md and `docs/reference/commands.md` point to `docs/reference/verifications.md` instead of listing the tools.

## 0.10.3

### Patch Changes

- 974a207: The templates use check-tree 0.14.0 (`--shrink-known-violations`), check-exceptions 0.2.0 (counts `oxlint-suppressions.json` and `.alint-baseline.json`) and alint-config 0.2.4 (the `exact-dependency-versions` message quotes the range).

## 0.10.2

### Patch Changes

- 6b653ea: The README and `AGENTS.md` say how to take the changes of the template: `.brutalway.json` records how the project was made, and `npx create-brutal@latest update` merges what changed since.
- c1caf4d: `docs/reference/verifications.md` lists `oxlint-suppressions.json` and `.alint-baseline.json` among the files check-exceptions counts.

## 0.10.1

### Patch Changes

- c898787: `docs/concepts/architecture.md` says that `src/app/AppConfig.ts` creates the services, since the `FEATURES` table moved that out of `src/app/buildApp.ts`.

## 0.10.0

### Minor Changes

- 2971031: `npm run check` ends with `check-secrets`, which fails when a file git would commit holds a key, a token or a password, and `check-exceptions`, which fails when a disable comment or an ignore list grew since the fork point with the main branch. The CI workflow clones the whole history so that `check-exceptions` finds that fork point. `docs/reference/verifications.md` describes both, and check-tree moves to 0.13.0.

## 0.9.0

### Minor Changes

- 9a59c86: A feature is registered by one entry of `FEATURES` in `src/app/AppConfig.ts`, and `src/app/buildApp.ts` registers them in order: adding a feature no longer edits `buildApp.ts`, which stays within the size limits however many features the API has.

## 0.8.5

### Patch Changes

- 321e350: Moves to `@brutalway/check-tree` 0.12.0, `@brutalway/dependency-cruiser-config` 0.12.1, `@brutalway/alint-config` 0.2.3 and, on vite, next and react-native, `@brutalway/oxlint-config-react` 0.5.1. Their messages say "shared feature" for a folder of a `shared/`, like the docs, and check-tree no longer counts a test as a consumer of a shared file.

## 0.8.4

### Patch Changes

- 97fcb54: The docs and `AGENTS.md` say "shared feature" for a folder of a `shared/`, where they said "slice", and "kind folder" where they also said "category folder". `docs/reference/layout.md` ends with a Words section that defines feature, sub-feature, shared feature, kind folder, consumer and entry point, and links to the glossary of brutalway. On react-native, the layout no longer says that `src/app/` holds the i18n setup and the messages, which live in `src/features/i18n/` and `locales/`.

## 0.8.3

### Patch Changes

- 1e15cfc: Moves to `@brutalway/check-tree` 0.10.1. On react-native, a platform variant such as `alert.web.ts` gets the consumers of `alert.ts`, so a file of a slice that only the variant imports is no longer reported as used by a single feature.

## 0.8.2

### Patch Changes

- eaa23d3: Moves to `@brutalway/check-tree` 0.10.0 and `@brutalway/agent-hook` 0.4.0. check-tree reads its options from the `"check-tree"` key of `package.json`, and the agent hook runs it with no flag, so both check the tree the same way. On react-native, a platform variant such as `useScreenTitle.web.ts` has the kind of `useScreenTitle.ts` and counts as one file with it, and `docs/reference/layout.md` says when to write one instead of `Platform.select`. On next and package, `--root-entries` moves from the `tree` script and `.claude/settings.json` to `"rootEntries": true` in that key.

## 0.8.1

### Patch Changes

- 01e6370: Moves to `@brutalway/check-tree` 0.9.0, which reads `.check-tree-known-violations.json` when it exists. The templates have no violation to list, so nothing else changes.

## 0.8.0

### Minor Changes

- 6f9fb20: The checks catch up with the single `src/shared/` split into slices. `@brutalway/dependency-cruiser-config` 0.11.0 follows the imports of a presenter: it is refused when it reaches a store, a client, zustand or react-query through any chain of imports, and when it imports an orchestrator, while a hook of local state stays fine. The oxlint config of each template (`oxlint-config-react-vite` 0.5.0, `-next` 0.3.0, `-react-native` 0.3.0, `-fastify` 0.3.0, `-node` 0.3.0) rejects an orchestrator or an `xRoutes.ts` in a `shared/` at any depth, and an `export default` outside the files a tool or the framework loads by their default export.

## 0.7.0

### Minor Changes

- 2349b0e: `src/shared-features/` and `src/shared/` merge into one `src/shared/` that holds one folder per slice, as `@brutalway/dependency-cruiser-config` 0.10.0 and `@brutalway/check-tree` 0.8.0 ask. `src/shared-features/todos/` becomes `src/shared/todos/`, with `normalizeTitle.ts` next to `todosSelectors.ts` in its `lib/`, `readEnv.ts` and `EnvTypes.ts` of template-fastify go into `src/shared/env/`, and the empty `src/shared/` of template-package goes. In `src/features/todo-list/shared/`, `TitleInput`, `TitleError` and `useTitleForm` do not import each other, so each one gets its slice: `title-input/`, `title-error/` and `title-form/`. The docs follow.

## 0.6.0

### Minor Changes

- 311e7fc: `src/app/` imports features only, and a file of a `shared/` folder that a single feature uses moves into it. On fastify, the server and its Swagger UI live in `src/features/http-server/`, the connection in `src/features/database/`, a service builds its queries from the database it gets, the route tests mount their feature on `test-utils/createTestServer.ts`, `ErrorSchema` moves into `src/features/todo-list/TodoListSchemas.ts` and `readEnv.ts` to the root of `src/shared/`. On react-native, the frame of the page and the themed stack come from `src/features/page-shell/`. On package, `todosFile.ts` reads and writes the JSON itself, since it was the only user of `src/shared/jsonFile.ts`.

## 0.5.0

### Minor Changes

- 5853e3b: `npm run check` runs knip a second time with `--production`, on `src/` without its tests, so a file or an export of `src/` that only a test uses is reported. A helper shared by tests goes in `test-utils/`, at the root, imported through `@test-utils/` (`#test-utils/` on fastify and package), and `@brutalway/dependency-cruiser-config` 0.8.0 rejects an import of it from production code. On vite, next and react-native, dependency-cruiser reads `tsconfig.test.json` to resolve that alias. On next, `check-tree` runs with `--root-entries`, so `src/proxy.ts` and the other files Next.js reads at the root of `src/` stay there. template-next moves to `@brutalway/oxlint-config-next` 0.1.2, which accepts `src/instrumentation-client.ts`.

## 0.4.1

### Patch Changes

- 1e74217: `@brutalway/check-tree` 0.6.0 and `@brutalway/dependency-cruiser-config` 0.7.0: `npm run check` rejects a folder the layout does not name, like a concept folder under `src/shared/`, and an import between two sub shared features.
- 5485d9e: The layout and verifications pages describe the folders check-tree accepts in each layer and the sub shared features, `shared-features/<y>/` inside a feature or a shared feature, with the import rules that keep them apart. In template-react-native the theme and the `Button` move from `src/shared/theme/` to `src/shared-features/theme/`, since `src/shared/` holds kind folders only.
- dbc7821: The README starts with the `npm create brutal` command that creates a project from the template, and `docs/reference/options.md` lists each option: its flag, its values, its default, what it adds or removes and the flags it cannot be used with, with an example without questions.

## 0.4.0

### Minor Changes

- 8ec0f81: `AGENTS.md` tells the agent what to do when a brutalway check rejects valid code, misses a case, crashes or prints an unclear message: no `oxlint-disable` or rule turned off, it tells the user and offers an issue or a pull request on brutalway, with a draft, and opens nothing before the user agrees. `docs/guides/work-with-an-agent.md` says so too.

## 0.3.0

### Minor Changes

- 00cf6cb: The docs are split by what they are for. The README keeps the introduction, getting started and a list of links. `docs/guides/` holds the tasks, `docs/reference/` the commands, the layout and `verifications.md` (moved from `docs/`), plus the endpoints on template-fastify, and `docs/concepts/architecture.md` moved from `docs/`.

### Patch Changes

- a0b6976: `npm run deps` runs dependency-cruiser with `--output-type err-long`, so each import that breaks a layer rule comes with the comment of the rule, which says what to change.
- c438506: No function is longer than 25 lines. On vite, `TodoItem` is split into `TodoItemCheck` and `TodoItemActions`, the list moves from `TodoListLayout` to `TodoItems`, and `TodoInput` and `TodoEditor` share `TitleInput` and `TitleError` from `src/features/todo-list/shared/presenters/`. On fastify, `createTodosQueries` prepares its statements in a function of their own.
- 310cccc: The code is formatted at 100 columns with `@brutalway/prettier-config` 0.3.0, and the functions that grew past 25 lines are split again: on fastify, each route of `todoListRoutes.ts` is registered by a function of its own.

## 0.2.1

### Patch Changes

- 7a815dc: The Swagger UI theme uses the pastel colors of the series: yellow `#ffe98f`, pink `#ffb8e6` and blue `#b3c5ff`, with dark text on the blue method badge.

## 0.2.0

### Minor Changes

- a0fbb5d: `AGENTS.md` sums up for a coding agent what `npm run check` runs and the conventions worth knowing before writing code, with pointers to `README.md` and `docs/`. `CLAUDE.md` imports it with `@AGENTS.md`, and alint checks its paths like those of the README.
- 1e8e26f: `npm run check` runs `check-doc-length` (`@brutalway/check-doc-length`): a Markdown file of the project longer than 300 lines fails it, and `npx check-doc-length split <file>` shows how to cut it into a folder along its `##` headings.
- 1654ce3: `npm run check` runs `check-doc-links` (`@brutalway/check-doc-links`): a link of a Markdown file to a page that is gone fails it, other errors only warn, and nothing is requested when the machine is offline.
- 9c29d82: `npm run check` runs `check-doc-sources` (`@brutalway/check-doc-sources`): when a file you changed is cited by a Markdown file that did not change, it prints a warning naming the doc and the line, without failing.
- f1b60f3: `npm run check` runs jscpd (`.jscpd.json`): a block of 8 lines or 120 tokens that appears twice in `src/`, tests left out, fails it.

### Patch Changes

- Use the @brutalway packages of this release. `check-doc-links` keeps its default skipped links when `docLinks.skip` is set, `check-doc-sources` no longer crashes on a link with a malformed `%`, the agent hook says which check could not start, and `file-named-after-export` also reports a named default export.

## 0.1.0

### Minor Changes

- First versioned release. Fastify and TypeScript run by Node without a build step, with the todo list API as the example (Zod schemas, `node:sqlite`, a themed Swagger UI on `/docs`), `node:test` tests, and the `@brutalway/*` checks run by `npm run check`, the pre-commit hook and CI.
