# create-brutal

## 0.26.3

### Patch Changes

- e71360b: Keep the `*Config.ts` files of the stacks as plain data: the texts they carry are `{{text:name}}` references that a function of `lib/` reads when the changes are built, so `dependency-cruiser-config` 0.18.6 reports no violation. The generated projects are unchanged.

## 0.26.2

### Patch Changes

- e44f852: The generated `oxlint.config.ts` files import the `*Preset` exports of the oxlint configs, and the pins follow the templates.

## 0.26.1

### Patch Changes

- 77a9767: The usage text and the docs now run the scaffolder as `npm create brutal@latest`, so that npx fetches the latest version instead of a stale copy in the cache.

## 0.26.0

### Minor Changes

- f9f62f9: Say which answer a rule imposes: when an interactive question is skipped because the other options leave one value, the CLI prints that value and the option behind it
- 8e740a1: Ask what to change when `update` runs in a terminal without `--to`, `--set` or the new `--yes`: the CLI lists the recorded answers, asks which ones to change and their new values, then updates as if they were passed with `--set`
- 7d70ea7: Offer the Recommended, Minimal and Complete presets after the stack question, next to the step by step questions, and accept `--preset recommended|minimal|complete` as well as a JSON file

### Patch Changes

- dc8f4dd: Ask the project folder again, with the reason, when the one given on the command line is invalid or not empty, and refuse a path that is a file with a clear message instead of a raw ENOTDIR
- e2049a2: List every limit of the rigor levels in the level question: nesting depth, parameters and variables per function next to the lengths

## 0.25.4

### Patch Changes

- afae28d: Format the fastify server file whatever the project name: the title now sits in its own constant, so the substituted line cannot make the other lines overflow

## 0.25.3

### Patch Changes

- f59b506: Pin `@brutalway/prettier-config` 0.4.0 in the Tailwind stack.

## 0.25.2

### Patch Changes

- bb62040: Remove the `playwright` dev dependency of the frontend templates when component tests are turned off.

## 0.25.1

### Patch Changes

- c44392c: Keep the stack edits in line with `mockReset: true` in the Vitest projects and the explicit types of the fastify template.

## 0.25.0

### Minor Changes

- 1cad21d: create-brutal generates projects from the templates that follow the test folders. `--no-unit-tests` now also removes `test/integration/`, the doubles of `test/support/mocks/` and their entry in `knip.json`, `@brutalway/oxlint-config-testing` with `testingConfig`, and the `#test-support/*` alias of the fastify and package stacks. `--no-example` drops the doubles and integration tests of the todo list with it, and a test removed or moved with its source takes its `test/integration/` twin along. Without i18next, `src/app/I18nConfig.ts` (`src/I18nConfig.ts` on react-native) goes with `createI18n.ts`, and the French resources of `--i18n en-fr` are written into it. The fastify stack registers its features in `src/app/appFeatures.ts` and keeps `test/support/fakeTodoServices.ts`; with `--no-database`, the service tests run on the in-memory store and the `openDatabase` double is removed. A change can now list `removeKnipEntries`, which removes entries of `knip.json` whatever the formatting.

## 0.24.2

### Patch Changes

- 94f4b7d: A project made without an example and without e2e tests, which has no `test/` folder, passes `npm run check` again: the `deps` script of the templates names `test` as the glob `'@(test)'`, so depcruise no longer fails with "Can't open 'test'", and a `test/` added later is cruised. The options that turn the tests off no longer edit the `deps` script.

## 0.24.1

### Patch Changes

- 6b9527a: Generated projects get the pins @brutalway/dependency-cruiser-config 0.16.0 (rule feature-shared-private) and @brutalway/check-tree 0.19.1.

## 0.24.0

### Minor Changes

- d336c93: The stacks generate the domain layout: the todo example is the domain `src/domains/todos/` with its members and its shared feature, and the `shared/` of a project holds `features/` and `domains/` only.

## 0.23.5

### Patch Changes

- 02ec1d5: The jest setup of a react-native project mocks async-storage 3 through `@react-native-async-storage/async-storage/jest`.
- de3dd3b: create-brutal: posthog-react-native 5 for the `--analytics posthog` option of react-native projects, @clack/prompts 1.9.0, and refreshed pins for react-hook-form, @tanstack/react-query, posthog-js, lucide-react, expo-file-system and the vite babel plugins. oxlint-config-typescript: eslint-plugin-sonarjs 4.2.3.

## 0.23.4

### Patch Changes

- 6c530f4: A fastify project without the example or without unit tests no longer declares the `#test-support/*` entry in `imports`, which knip 6.50 reports as unused once `test/support/` is gone.
- f60ec77: A fastify project that drops the `#test-support/*` entry of `imports` also words its docs as "add it with the first helper", like template-package does.
- f60ec77: An Expo Go project drops the `expo-dev-client` entry of the `plugins` in `app.json` along with the dependency, and the sentence of `docs/reference/verifications.md` that explains it.

## 0.23.3

### Patch Changes

- 47c16e7: The `deps` script of a generated project lists `src` and `test` as directories: it drops `test` when the project has no `test/` folder (no unit tests, no e2e tests), and the shadcn stack adds `third-party`.

## 0.23.2

### Patch Changes

- 8bdaea3: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.23.1

### Patch Changes

- 3e2ea01: The tailwind, shadcn, react-hook-form and tanstack-query options add the latest @brutalway oxlint configs.

## 0.23.0

### Minor Changes

- cb57680: The shadcn option adds `third-party/` to `docLinks.pathPrefixes` and `shadcn` to `check-repo.allowedSubfolders` in `package.json`, where it used to edit `.alint.yml`.

### Patch Changes

- 482256c: The shadcn option no longer pins @brutalway/agent-hook to 0.2.1: the template's version stays, so the hook keeps running check-repo and check-doc-links.

## 0.22.1

### Patch Changes

- 1398450: The vite stack without i18n edits the verifications page again: its replacement matched a sentence that had been reworded.

## 0.22.0

### Minor Changes

- 5bcafd2: New `--level permissive|rigorous|brutal` option on every stack, `brutal` by default. It writes the rigor level in the `typescriptConfig()` call of `oxlint.config.ts` and the matching limits in `docs/reference/verifications.md`, and sets the default of `--i18n` (`none` for `permissive` and `rigorous`). The templates call `typescriptConfig()` from `@brutalway/oxlint-config-typescript` first in `extends`, and the line width is part of the level.

### Patch Changes

- d2a3075: `--help` shows that the default of `--i18n` follows `--level`, and its columns are wide enough for `--level`.

## 0.21.1

### Patch Changes

- 0d60dbd: The long texts of the stacks (documentation paragraphs and file snippets that the generator inserts) live in `texts/<stack>/*.txt`, which the package ships and reads at run time. The projects it generates do not change. `scripts/runMatrix.ts` and the long messages of `update` and `readState` follow the 100-column width.

## 0.21.0

### Minor Changes

- 64b4085: The projects follow the new layout of the templates: the messages live in a `locales/<language>/` folder of the feature that owns them (`src/features/<feature>/locales/`, `src/app/locales/` for the app), the i18n setup sits in `src/app/` (at the root of `src/` on react-native), and `i18next.config.ts` names the folder of each namespace after its feature. The options that add French, remove i18n, the example, zustand, forms or server state edit these files and the docs to match.

  `oxlint.config.ts` extends `lineWidthConfig`, so a line over 100 columns fails the lint. The Tailwind class lists of the examples become named utilities of `globals.css`, the language files of react-native move to `src/shared/`, and the `I18nProvider` test no longer needs the example title.

  `npm run matrix` removes a project once its commands ran, failed or not, prints each failure at once and gives every run its own port for the end-to-end tests.

## 0.20.0

### Minor Changes

- ac61248: A `--package-manager` option on the five stacks, `npm` by default or `pnpm`. With `pnpm`, the project gets `"packageManager": "pnpm@12.23.0"` and a `pnpm-workspace.yaml` that holds the build scripts allowed to run (`allowBuilds`), the overrides, `saveExact` and `engineStrict`, plus `nodeLinker: hoisted` on react-native for Expo and Metro: pnpm 12 no longer reads the `pnpm` field of `package.json`, so `allowScripts`, `overrides` and `.npmrc` go. The hook, the CI workflow (with `pnpm/action-setup` before `setup-node`), the scripts and the docs call `pnpm`, `pnpm exec` for a tool of the project and `pnpm dlx` for `create-brutal@latest` or `eas-cli`. `pnpm-lock.yaml` replaces `package-lock.json`, create-brutal installs with pnpm when asked to install, and the next steps it prints use pnpm.

  The example todo `Run npm run check` becomes `Run the checks`, and `playwright.config.ts` starts `vite preview` or `next start` without `npx`, which the `e2e` script puts on the `PATH` for npm and pnpm alike.

## 0.19.1

### Patch Changes

- 40ca4d8: The projects get oxlint-config-react-vite 0.6.1, oxlint-config-next 0.5.1, oxlint-config-react-native 0.3.4 and oxlint-config-node 0.3.1, so the test overrides of oxlint cover `test/e2e/**`.

## 0.19.0

### Minor Changes

- 8643750: The projects keep their tests in `test/`: `test/unit/` at the path of their source, `test/e2e/` for the Playwright specs and `test/support/` for the helpers, where `test-utils/` was. They get check-tree 0.15.0, dependency-cruiser-config 0.14.0 and agent-hook 0.5.0. An option that removes or moves a file of `src/` removes or moves its test in `test/unit/` with it, and the folders left empty in `test/` are deleted.
- 8a1de36: A `--[no-]unit-tests` option, yes by default, on the five stacks. Without it, the project gets no `test/unit/` or `test/support/`, no test runner and no `test` script: Vitest and its config on vite and next, Jest and its config on react-native, the `node:test` lint config on fastify and package. The test step leaves the CI workflow, and the test lines leave `AGENTS.md` and the docs. `--component-tests` and `--coverage` need it, and `--e2e` stays independent. check-tree still checks `test/unit/`, so a test added later goes at the path of its source.

  The `tsconfig.third-party.json` of next with shadcn/ui no longer loads the types of `vite/client`, which only resolved while Vitest brought vite in.

## 0.18.0

### Minor Changes

- 458b452: `--analytics` writes `src/shared/analytics/analyticsTracker.ts`, called as `analyticsTracker.track(...)`, since an `xClient.ts` is a client of an external API. With `--server-state`, vite and react-native create the `QueryClient` in `src/features/query-client/QueryProvider.tsx`, as next does, and mount `<QueryProvider>` instead of a separate `queryClient.ts`. The projects get dependency-cruiser-config 0.13.0 and oxlint-config-react-native 0.3.3.

  Coverage leaves out `XProvider.tsx` files, like the orchestrators, and `xTracker.ts` files, like the clients.

## 0.17.4

### Patch Changes

- ce1d3e9: The projects get @brutalway/check 0.3.0, whose `npm run check` runs every check at the same time, and @brutalway/check-exceptions 0.2.1.

## 0.17.3

### Patch Changes

- 8067f38: The projects get the new rules of oxlint-config-typescript 0.8.3, oxlint-config-zustand 0.3.1, oxlint-config-react 0.5.3, oxlint-config-react-native 0.3.2 and dependency-cruiser-config 0.12.4. A react-native project has its page frame in `src/features/page-layout/PageLayout.tsx`.

  The language switch of a vite project with `--i18n en-fr` is `src/features/language-switch/LanguageSwitchContainer.tsx`, since it reads and changes the language, and `src/app/` imports only orchestrators.

## 0.17.2

### Patch Changes

- bc81a86: The projects get check-tree 0.14.1 and oxlint-config-typescript 0.8.1.

## 0.17.1

### Patch Changes

- 1fe73e5: The package template's `docs/reference/verifications.md` says that a `logger.ts` or `xLogger.ts` may use the console.

## 0.17.0

### Minor Changes

- 41af151: The projects run their checks with `brutal-check` from `@brutalway/check`: `npm run check` is `brutal-check`, and each check is a script of its own (`format:check`, `repo`, `unused`, `secrets`, `exceptions` join the others). A project whose `check` line had its own checks keeps it on `update`: set it to `brutal-check` followed by them.

## 0.16.2

### Patch Changes

- ff9eb96: The projects get check-tree 0.14.0, check-exceptions 0.2.0 and alint-config 0.2.4, with the docs that say what check-exceptions counts.

## 0.16.1

### Patch Changes

- e0a54a1: `update` says the project is already up to date instead of rerunning the merge when the version, the stack and the answers are those of `.brutalway.json`, and says when the two versions generate the same files, so that only `.brutalway.json` changed.

## 0.16.0

### Minor Changes

- e1b380c: A project records the version that made it, its stack, its name and every answer in `.brutalway.json`, and `npx create-brutal@latest update` merges what changed in the template since then: it generates the project at both versions with the same answers and cherry-picks the difference into the working tree, so the project keeps its own changes and conflicts show up as in any git merge. `package.json` is merged key by key. `--to` picks the target version, `--set` changes an answer, `--from` and `--stack` attach a project made before 0.16.0, and `check` exits with 1 when a newer version changes the project.

  Without the database option, the fastify architecture doc no longer mentions the database that `src/app/buildApp.ts` opens.

## 0.15.2

### Patch Changes

- 511e2ae: A vite, next or react-native project without the example and with i18n is created again: the edit of `docs/guides/translations.md` looked for "each shared feature has its own namespace" while the templates say "each feature".

  A react-native project without i18n is created again too: the edit of `docs/reference/layout.md` looked for a line the template no longer has.

## 0.15.1

### Patch Changes

- 9a59c86: The fastify stack edits `src/app/AppConfig.ts` and `src/app/AppTypes.ts`, where the template now lists its features, when the example or the database is left out.

## 0.15.0

### Minor Changes

- 356f65f: `--i18n` takes a value on vite, next and react-native: `en`, the default, gives the projects of today, `en-fr` replaces the old `--i18n`, and `none` leaves i18next out for an app in a single language, with the English texts written in the components. `--i18n` without a value, `--no-i18n` and `"i18n": true` in a preset are refused. On next, the instrumentation files leave the coverage, as `src/proxy.ts` does.

  Two fixes for projects without the example: vite gets a test of `createI18n`, so `--coverage` no longer fails on a project with no other test, and the README of `--ui shadcn` no longer cites a `src/shared/` folder that may not exist.

## 0.14.0

### Minor Changes

- 70cf121: `--server-state` on the next stack: TanStack Query, a `QueryProvider` in `src/app/layout.tsx`, and an Oxlint config that rejects `'use server'` and `'use cache'`. With the example, the todos go through a route handler under `src/app/api/` instead of a zustand store.

## 0.13.0

### Minor Changes

- 2349b0e: The projects follow the single `src/shared/` split into slices of the templates, where each file of a slice has two consumers, whatever the options:

  - `analyticsClient.ts` goes into `src/shared/analytics/`
  - with server state, the cache profiles sit next to their user: `standard` in `src/features/query-client/QueryConfig.ts`, and with the example `live` in `src/features/todo-stats/QueryConfig.ts`. In the example, `src/shared/todos/` keeps the client, the keys, the schemas, the types and `useTodoMutations.ts`, which both features use. The filter store moves into `src/features/todo-list/`, `useTodoList.ts` reads it and the list query itself, and `useTodoStatsQuery.ts` moves into `src/features/todo-stats/`
  - with forms and without server state, `TodosSchemas.ts` sits next to `useTitleForm.ts` in `src/features/todo-list/shared/title-form/`
  - `normalizeTitle.ts` stays in `src/shared/todos/` unless only the title form uses it, with server state and without forms, where it moves into `src/features/todo-list/shared/title-form/`
  - on react-native with i18n, `pickLanguage.ts` and `languageStorage.ts` move into `src/features/i18n/lib/`, next to `createI18n.ts`
  - on react-native without the example, the theme moves into `src/features/page-shell/configs/` next to `StackConfig.ts`, or, with i18n, the `Button` and `ThemeTypes.ts` move into the language switch

  A folder left empty under `src/` once the options are applied is removed, and a project without the example no longer gets an empty `src/shared/` with a `.gitkeep`.

## 0.12.0

### Minor Changes

- e115048: The overlays follow the templates: the i18n setup lives in `src/features/i18n/`, the messages in `locales/`, and the routes of react-native in `src/app/`. With `--i18n` on react-native, the languages, their storage and `pickLanguage` move into `src/shared-features/language/`, since `src/features/i18n/` and `src/features/language-switch/` both use them and a feature cannot import another one.

### Patch Changes

- aad3ecb: With `--ui shadcn`, the hook keeps the options the template gives it when `--vendored third-party` is added, so a next app keeps `--root-entries`.

## 0.11.0

### Minor Changes

- 311e7fc: A created project follows the templates: `src/app/` imports features only. With `server-state`, the `QueryClient` lives in `src/features/query-client/`, along with `QueryConfig.ts` when there is no example. On react-native without the example, `--analytics` puts `analyticsClient.ts` and the `useAppOpened` hook that sends `app_opened` in `src/features/analytics/`. On fastify without a database, the todos of the example stay in a `Map` shared by both services. A stack change can now `move` files.

## 0.10.5

### Patch Changes

- 5853e3b: A created project runs `knip --production` in `npm run check` and keeps test helpers in `test-utils/`. Without the example, `knip.json` names no file of `src/` any more: with `--analytics`, the app sends an `app_opened` event at startup (from `src/main.tsx` on vite, `src/instrumentation-client.ts` on next, the root layout on react-native), so `analyticsClient.ts` is used from the start, and react-native without i18n drops `Button.tsx` and `ThemeTypes.ts`, which nothing imports. With `--ui shadcn` or `--analytics`, the project keeps the `@brutalway/dependency-cruiser-config` of its template instead of going back to 0.6.0.

## 0.10.4

### Patch Changes

- 1e74217: A created project runs `@brutalway/check-tree` 0.6.0 and `@brutalway/dependency-cruiser-config` 0.7.0, which reject a folder the layout does not name and keep the sub shared features apart.

## 0.10.3

### Patch Changes

- dbc7821: The reference of the README links to the options page of each template, where the flags, values, defaults and incompatible flags of every option are listed, and a test compares these pages with the definitions of the stacks. A created project drops that page and the section of its README about `npm create brutal`.
- 5485d9e: The react-native stack edits the theme in `src/shared-features/theme/`, where template-react-native now keeps it.

## 0.10.2

### Patch Changes

- 51ebbed: The `next` projects install `@brutalway/oxlint-config-next` 0.1.1, so a project with the example and `analytics` passes `npm run check`: its `TodoListLayout.tsx` may import `analyticsClient.ts`.

## 0.10.1

### Patch Changes

- d8ea465: The `next` and `react-native` projects extend `@brutalway/oxlint-config-next` and `@brutalway/oxlint-config-react-native`, and the `analytics` option installs `@brutalway/dependency-cruiser-config` 0.6.0.

## 0.10.0

### Minor Changes

- 972574d: `npm create brutal` offers a `next` stack, template-next on the Next.js App Router. It takes the options of the vite stack except `server-state`: styling, shadcn/ui, dark theme, forms, i18n, React Compiler, analytics, component tests, coverage, e2e, the Claude Code hook and CI. With `i18n`, the language is saved in a cookie and read on the server, so the page comes in the right language from the first render. The changes both front-end stacks share now live in `src/features/stacks/configs/frontendChangesConfig.ts`, and each stack fills in its own file names through `fillAnchors`. The vite projects come out byte for byte the same.
- 284c471: `npm create brutal` offers a `react-native` stack, template-react-native on Expo and Expo Router. It takes the options of the vite stack that make sense on a phone: dark theme, TanStack Query, forms, i18n, React Compiler, analytics, component tests and coverage, plus `expo-go` to run the app in Expo Go instead of a development build. `app.json` takes the name of the project, and its identifier on the stores becomes `com.example.<name>`.
- 5224fa7: With shadcn/ui and the GitHub Actions workflow, CI runs `npx shadcn add <name> --overwrite` on each file of `third-party/shadcn/` and fails when the result differs from the commit, so a hand edit of a vendored primitive is caught even when it did not go through the agent hook.

## 0.9.0

### Minor Changes

- c438506: A function holds 25 lines at most, blank lines and comments not counted, and nests blocks and callbacks 3 levels deep at most (`max-lines-per-function`, `max-depth`, `max-nested-callbacks`), as in the Norminette of 42. Tests have no length limit. A project whose functions are longer starts failing. In the vite example, `TodoItem` is split into `TodoItemCheck` and `TodoItemActions`, the list moves to `TodoItems`, and `TodoInput` and `TodoEditor` share `TitleInput` and `TitleError` from `src/features/todo-list/shared/presenters/`.
- 13485ca: A file declares 5 top-level functions at most (`function-size/max-functions`), as in the Norminette of 42: function declarations and functions assigned to a top-level `const`, exported or not. Nested functions, callbacks and object methods do not count. A project with a file of 6 functions starts failing. The packages move their helpers into files of their own, with no change in behavior. With `server-state`, the in-memory API of the vite example is split into `devApi.ts`, the Vite plugin, and `devApiRoutes.ts`, which answers each route from a table.
- 11f6d20: A function takes 4 parameters at most (`max-params`) and declares 5 local variables at most (`function-size/max-variables`), as in the Norminette of 42. Each name bound by a destructuring counts, a nested function is counted on its own, and tests are exempt. A project with longer signatures or more locals starts failing. The packages are rewritten to fit, with no change in behavior.
- 310cccc: Prettier wraps lines at 100 columns instead of 200, the closest to the 80 of the Norminette that the templates fit today. A project that extends the config gets reformatted on its next `prettier --write`, and some `if` bodies need braces once they move to their own line. The vite, fastify and package templates are formatted at 100 and pin `@brutalway/prettier-config` 0.3.0.
- 00cf6cb: The docs of a new project are split by what they are for. The README keeps the introduction, getting started and a list of links. `docs/guides/` holds the tasks (starting your own app, working with an agent, translations on vite, publishing on package), `docs/reference/` the commands, the layout, the endpoints on fastify and `verifications.md`, and `docs/concepts/` holds `architecture.md`. Turning off `claude-hook`, `release` or the fastify example removes the matching guide or reference page with its link.

### Patch Changes

- a0b6976: `npm run deps` runs dependency-cruiser with `--output-type err-long`, so each import that breaks a layer rule comes with the comment of the rule, which says what to change.

## 0.8.0

### Minor Changes

- 5c45ee3: New `dark-theme` option on vite, off by default. It adds a `@media (prefers-color-scheme: dark)` block to `src/app/globals.css` that gives each color token a dark value, so the app follows the theme of the system with the same classes and stylesheets, in plain CSS, CSS Modules and Tailwind. Text keeps a contrast of 4.5:1 on every color, and with e2e tests on, `e2e/darkTheme.spec.ts` runs axe with the system in dark mode.

  With `--ui shadcn`, the `dark:` classes of the vendored primitives now only apply under a `.dark` class (`@custom-variant dark` in `src/app/globals.css`). Before, a system in dark mode turned the fields and checkboxes grey on a light page.

  `@brutalway/oxlint-config-tailwind`: the message of `no-dark-variant` no longer says the project is light only. It says to give the token its dark value in the stylesheet that declares it.

- 7a815dc: The vite projects take a pastel palette in every styling value: yellow `#ffe98f`, pink `#ffb8e6` and blue `#b3c5ff`. Text on these colors uses a new `on-accent` token, dark in both themes, and the focus outline has its own `focus` token so it keeps a strong blue on the cream page. With `dark-theme`, the accents stay pastel in the dark and keep their dark text. With shadcn/ui, the primary and destructive buttons and the checked checkbox use `on-accent` too.

### Patch Changes

- A Tailwind, shadcn/ui, react-hook-form or TanStack Query project installs the current `@brutalway/oxlint-config-tailwind` 0.1.2, `oxlint-config-shadcn` 0.2.0, `oxlint-config-react-hook-form` 0.2.0 and `oxlint-config-tanstack-query` 0.2.0, instead of the 0.1.0 versions it still pinned.

## 0.7.1

### Patch Changes

- Projects start from the templates with their lockfiles on the @brutalway packages of the last release, so `npm ci` works in a new project before its first `npm install`.

## 0.7.0

### Minor Changes

- a0fbb5d: Each vite option writes its own lines of `AGENTS.md`, as it does in the README: the styling value, shadcn/ui, server state, forms, French, the React Compiler and analytics each add or replace a convention, and a project without e2e drops `npm run e2e`.
- 854b682: New `analytics` option on vite: `none` by default, `module` or `posthog`. Both write `src/shared/analyticsClient.ts`, the only place events leave the app (`analyticsClient.track('todo_added')`, which the example calls when a task is added). With `module` it dispatches an `analytics` event on `window` for any tool to plug in. With `posthog` it sends to PostHog when `VITE_POSTHOG_KEY` is set, and nothing otherwise, with autocapture and remote scripts off and the PostHog hosts allowed in `connect-src`.

  `@brutalway/dependency-cruiser-config` adds `analytics-in-client`: `posthog-js`, `@segment/analytics-next`, `mixpanel-browser`, `@amplitude/analytics-browser`, `react-ga4` and `@vercel/analytics` are only imported from an `analyticsClient.ts`.

- afbf814: New `css-modules` value for the `styling` option on vite: each component of the example gets its own `X.module.css` next to it, and `happy-css-modules` writes the types of the class names so `styles.typo` fails `tsc`. Projects in plain CSS or CSS Modules now run stylelint with `@brutalway/stylelint-config`, a new package with three rules: `color-tokens` (a color is a `var()` of a custom property declared in `src/app/globals.css`, with the closest tokens in the message), `module-next-to-component` and `no-unused-class`. In a `.module.css`, classes are camelCase. check-tree leaves `X.module.css` next to its component instead of asking to move it into `styles/`, and the agent hook runs stylelint on each edited stylesheet.
- a36a8fb: New `forms` option on vite, off by default: the title fields of the example go through `react-hook-form` with `zodResolver(TodoDraftSchema)`. `@brutalway/oxlint-config-react-hook-form` is a new package with `zod-resolver` (every `useForm` takes `resolver: zodResolver(...)`) and `validation-in-schema` (no validation passed to `register`, `useController` or a `Controller`). With `server-state`, `TodoDraftSchema` joins the API schemas and `todosClient.create` takes its inferred type. The CLI now writes `knip.json` the way Prettier formats it, so a long `ignoreDependencies` list no longer fails `prettier --check`.
- a916a80: New `i18n` option on vite, off by default: the project comes in English and French, with English and Français buttons in the header (a `Button` with `--ui shadcn`). `src/features/language-switch/` holds the switch, the list of languages and `languageStorage.ts`, which starts from the language saved in `localStorage`, or else the first language of the browser the project has, and keeps `<html lang>` and the title of the page in line. `i18next-cli status` then checks that French has every key, and with e2e, `e2e/language.spec.ts` switches to French, runs axe and reloads.
- 583202b: Every vite project now goes through i18next, whatever its options: the presenters of each styling value call `t()`, and a project without the example keeps an `app` namespace with its title. With `forms`, the messages of `TodoDraftSchema` are keys listed in `TITLE_ERRORS`, translated by `useTitleForm`.

  `@brutalway/oxlint-config-i18next` is a new package that runs `no-literal-string` from `eslint-plugin-i18next` as an Oxlint JS plugin: visible text in JSX, in `aria-label`, `aria-description`, `placeholder`, `title` and `alt`, and in template literals is reported, while a string without letters (`42%`, `×`) is not.

- 66a62bf: New `package` stack, from template-package: a standalone npm package with the todo list as its `"."` export and a `todo` bin. Its options are `example` (without it, `src/greet.ts` as the export and, with `bin`, a `src/cli.ts` named after the project), `bin`, `release` (changesets, a `release` script and a workflow publishing to npm with trusted publishing and provenance), `claude-hook` and `ci`. The project starts at version 0.1.0, without `private`, through the new `projectVersion` field of a stack.
- f1b60f3: `@brutalway/oxlint-config-typescript` reports a function whose cognitive complexity is above 15 with Sonar's own rule, `sonarjs/cognitive-complexity`. The whole `eslint-plugin-sonarjs` does not load under Oxlint with TypeScript 7, so a small plugin loads the file of that rule alone, from an exact version of the package.

  `@brutalway/oxlint-config-react` adds rules taken from bedrock: no array index as a `key`, `localStorage` and `sessionStorage` only in an `xStorage.ts` file, no `useX.tsx` hook file, no formatting (`toFixed`, `Intl`, `sort`, `filter`, `reduce`...) in a presenter, an orchestrator that calls at least one hook, and at most 6 props per component.

  `@brutalway/oxlint-config-i18next` leaves test files alone, since they pass literal props to what they render.

  New `coverage` option on vite, off by default, which needs component tests: `npm test` runs `vitest run --coverage` and fails under 90 % of presenters, pure functions, selectors and stores. With `i18n`, `LanguageSwitch.tsx` gets its component test, and `languagePreference.ts` becomes `languageStorage.ts`.

- fde3a22: New `react-compiler` option on vite, off by default: `vite.config.ts` runs `babel-plugin-react-compiler` 1.0 through `@rolldown/plugin-babel` and `reactCompilerPreset()`, outside Vitest, and `oxlint.config.ts` reports `useMemo`, `useCallback` and `memo` imported from `react`.
- 0b57e92: New `server-state` option on vite, off by default: the example reads and writes its todos through TanStack Query against the routes of template-fastify. `todosClient.ts` parses each response with Zod, query keys come from `todosKeys`, cache windows from `src/shared/QueryConfig.ts`, and the zustand store only keeps the filter. `devApi.ts` answers `/api` from an in-memory list in dev and preview, or proxies it to `API_URL`.

  `@brutalway/oxlint-config-tanstack-query` is a new package: `query-key-factory` and `named-cache-windows`, plus `exhaustive-deps` and `stable-query-client` from `@tanstack/eslint-plugin-query`. `@brutalway/oxlint-config-react` only accepts `fetch` in an `xClient.ts` and never inside an effect. The `xSchemas.ts` convention moves from the Fastify config to the TypeScript base, so the front gets it too. dependency-cruiser keeps clients, query hooks and `@tanstack/react-query` out of presenters and stores, and check-tree learns `xKeys.ts` and the `keys/` folder.

- b7940fa: New `ui` option on vite, `none` by default. `--ui shadcn` (with `--styling tailwind`) copies the Button, Input, Checkbox and Card of shadcn/ui into `third-party/shadcn/`, outside `src/`, and the example uses them. `components.json` points every alias of the shadcn CLI to `@third-party/shadcn`, so `npx shadcn add <name>` writes there too. The vendored files are checked by a TypeScript project of their own, `tsconfig.third-party.json`, referenced by the app and built with `tsc -b`. Prettier, Oxlint and check-tree skip the folder, knip takes its files as entries, and alint refuses any folder in `third-party/` but `shadcn/`. The tokens of `src/app/globals.css` give the primitives the look of the series without touching their files.

  `@brutalway/tsconfig` ships `react-vite-third-party.json`: `react-vite.json` without `exactOptionalPropertyTypes` and `noPropertyAccessFromIndexSignature`, for code copied from a registry.

  `@brutalway/dependency-cruiser-config/shadcn` extends the layers with `third-party-not-to-src` and `third-party-packages-only-from-third-party`: vendored code imports nothing from the app, and `radix-ui` and `class-variance-authority` are only imported from `third-party/`. Projects made with `--ui shadcn` use it and run `depcruise src third-party`.

  `@brutalway/oxlint-config-shadcn` is a new package with `primitives-first` (no raw `<button>`, `<input>`, `<select>` or `<textarea>`, the message names the primitive and the `npx shadcn add` command) and `one-icon-library` (icons only from `lucide-react`). Projects made with `--ui shadcn` extend it.

  `@brutalway/agent-hook` takes `--vendored <folder>`: the `PostToolUse` hook runs no check on a file there, and the same command as a `PreToolUse` hook refuses the edit with what to do instead (`npx shadcn add <name> --overwrite`, the tokens or a `data-slot` rule in `src/app/globals.css`, a wrapper in `src/`). Projects made with `--ui shadcn` and the Claude Code hook get both.

### Patch Changes

- 9f58866: `test` from `@brutalway/playwright-fixtures` also fails when the browser reports a violation of the page's Content Security Policy. The CLI formats every `tsconfig*.json` of the project the way Prettier does after its edits, as it already did for `knip.json`, since an option can make a list fit on one line again.
- ae69c73: With `react-compiler`, the example without `server-state` no longer wraps its visible todos in `useMemo`, which the option reports. `npm run matrix -- --only a=b,c=d` fixes some values in every project and covers the pairs of the other options: pairs alone never built that combination.

## 0.6.0

### Minor Changes

- 6b54a39: Options can have several values (`--styling tailwind`, `"styling": "tailwind"` in a preset), default to off and add files, dependencies and doc lines, and declare `conflicts` next to `requires`. A combination that cannot work stops the CLI before anything is written. `--help` lists the values and the default of each option.
- e455859: New `styling` option on vite: `--styling tailwind` writes the example with Tailwind CSS v4 classes and keeps the colors, fonts and shadows as tokens under `@theme` in `src/app/globals.css`. `@brutalway/oxlint-config-tailwind` reports any color that is not a token and names the closest ones, a heading without `font-display`, code without `font-mono` and any `dark:` class. `@brutalway/prettier-config/tailwind` sorts the classes.

## 0.5.1

### Patch Changes

- c4b03ab: Generated projects leave out the release setup of the templates: `.changeset/`, `CHANGELOG.md`, `.github/workflows/release.yml`, `@changesets/cli` and the `version` field.
- eefe611: The templates are downloaded from `templates/` in the brutalway repository. The template-vite and template-fastify repositories are no longer updated.

## 0.5.0

### Minor Changes

- Generated projects use the `@brutalway/*` packages instead of `@elnop/*`, and their docs point to BRUTAL way.
