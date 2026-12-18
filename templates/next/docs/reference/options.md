# Options

`npm create brutal@latest` creates a project from this template and asks one question per option below. Each answer adds or removes files, dependencies and scripts, and edits the docs to match, so whatever you pick, the project passes `npm run check` on the first run.

```sh
npm create brutal@latest my-app -- --stack next
```

## Create a project without questions

A yes/no option takes `--<option>` or `--no-<option>`, an option with several values takes `--<option> <value>`, and `--yes` takes the default of every question left:

```sh
npm create brutal@latest my-app -- --stack next --styling tailwind --i18n en-fr --no-e2e --yes
```

A preset file holds the same answers, and flags override it:

```json
{ "stack": "next", "git": true, "install": true, "options": { "styling": "css-modules", "dark-theme": true } }
```

```sh
npm create brutal@latest my-app -- --preset next.json --yes
```

## Every option

| Flag | Values | Default | Cannot be used with |
|---|---|---|---|
| `--level` | `permissive`, `rigorous`, `brutal` | `brutal` |  |
| `--[no-]example` | yes, no | yes | `--example` with `--no-zustand` |
| `--[no-]zustand` | yes, no | yes | `--no-zustand` with `--example` |
| `--styling` | `css`, `css-modules`, `tailwind` | `css` | `--styling css` with `--ui shadcn`, `--styling css-modules` with `--ui shadcn` |
| `--ui` | `none`, `shadcn` | `none` | `--ui shadcn` with `--styling css`, `--ui shadcn` with `--styling css-modules` |
| `--[no-]dark-theme` | yes, no | no |  |
| `--[no-]server-state` | yes, no | no |  |
| `--[no-]forms` | yes, no | no |  |
| `--i18n` | `none`, `en`, `en-fr` | `en` |  |
| `--[no-]react-compiler` | yes, no | no |  |
| `--analytics` | `none`, `module`, `posthog` | `none` |  |
| `--[no-]unit-tests` | yes, no | yes | `--no-unit-tests` with `--component-tests` |
| `--[no-]component-tests` | yes, no | yes | `--component-tests` with `--no-unit-tests`, `--no-component-tests` with `--coverage` |
| `--[no-]coverage` | yes, no | no | `--coverage` with `--no-component-tests` |
| `--[no-]e2e` | yes, no | yes |  |
| `--[no-]claude-hook` | yes, no | yes |  |
| `--[no-]ci` | yes, no | yes |  |
| `--package-manager` | `npm`, `pnpm` | `npm` |  |

A combination from the last column stops the CLI before anything is written, with a message naming both flags.

`example`, `claude-hook` and `ci`, along with `git` and `install`, work the same on every stack and are described in the [create-brutal reference](https://github.com/Elnop/brutalway/tree/main/packages/tools/create-brutal#every-stack). Here, without the example, `src/app/page.tsx` only shows the project name, which is also the title of the page, and only the `app` namespace of the messages remains.

Unless `i18n` is `none`, the texts are in the `locales/en/` folder of each feature and the components call `t()` through i18next. Without `server-state`, a server component can read the data itself and hand it to the client components, and the example keeps its todos in the browser, in zustand.

## level

How strict the lint is. The checks of architecture and dead code, and the rules that catch bugs, are the same at every level:

- `permissive`: no limit of size or style
- `rigorous`: 50 lines per function, blocks nested 4 levels deep at most, 4 parameters, a cognitive complexity of 15, 300 lines per file and 120 columns
- `brutal`: 25 lines per function, blocks nested 3 levels deep at most, 4 parameters, a cognitive complexity of 15, 5 local variables per function, 5 functions per file and 100 columns

The level is the argument of `typescriptConfig()` in `oxlint.config.ts`, and `docs/reference/verifications.md` lists the limits it applies. Moving up a level later means changing that argument.

## zustand

Without it, the `zustand` dependency is removed. The example needs the store, so `--no-zustand` comes with `--no-example`.

## styling

- `css`: one stylesheet per feature next to `src/app/globals.css`, checked by stylelint through `npm run styles`
- `css-modules`: an `X.module.css` next to each component in place of the feature stylesheets, and the styles of the page in a `page.module.css` next to `src/app/page.tsx`. `happy-css-modules` types them, so `styles.typo` fails `tsc`: it adds the `css-types` script, which `typecheck` and `prepare` run
- `tailwind`: Tailwind v4 classes in the components, through `@tailwindcss/postcss` and a `postcss.config.mjs`, with `tailwindcss` and `prettier-plugin-tailwindcss`. The colors, fonts and shadows are declared under `@theme` in `src/app/globals.css`, with Tailwind's own palette removed. `@brutalway/oxlint-config-tailwind` reports a color outside these tokens, a heading without `font-display` and any `dark:` class. stylelint and the `styles` script are removed

The todo list looks the same with all three.

## ui

With `shadcn`, the Button, Input, Checkbox and Card of [shadcn/ui](https://ui.shadcn.com) are copied into `third-party/shadcn/` as the registry wrote them, with `components.json`, and `src/` imports them through `@third-party/shadcn/`, an alias also declared in `vitest.config.ts`. It needs `--styling tailwind`.

- it adds `radix-ui`, `class-variance-authority`, `lucide-react` and `cn`, and `shadcn`, `@brutalway/oxlint-config-shadcn` and `@brutalway/dependency-cruiser-config` as dev dependencies
- `third-party/` has its own TypeScript project, `tsconfig.third-party.json`, and `typecheck` becomes `tsc -b`, so `src/` keeps every flag
- in `src/`, a raw `<button>`, `<input>`, `<select>` or `<textarea>` and any icon set but `lucide-react` are reported
- Prettier, Oxlint and check-tree skip `third-party/`, and `npx shadcn add <name>` adds the next primitive

## dark-theme

`src/app/globals.css` gives each color token a dark value under `@media (prefers-color-scheme: dark)`, so the classes and stylesheets stay the same. With `e2e`, `darkTheme.spec.ts` in `test/e2e/` runs axe in dark mode.

## server-state

Take it when every read and write goes through an API, a route handler of the project or another server, and the client reads it with TanStack Query. It adds `@tanstack/react-query`, a `QueryProvider` in `src/app/layout.tsx`, the `QueryClient` in a `query-client` feature, the cache profiles of `QueryConfig.ts` next to the client and `@brutalway/oxlint-config-tanstack-query`.

`oxlint.config.ts` also extends `noServerFunctionsConfig` of `@brutalway/oxlint-config-next`, which rejects every `'use server'` and every `'use cache'`. A server action would be a second way to the data, outside the API, and `'use cache'` a second cache next to the one of TanStack Query.

With the example, the todos come from a catch-all route handler, `app/api/[...path]/route.ts`, which keeps them in memory with one list per browser through the `todo-api` feature. A client parses each response with Zod (added as a dependency), the API filters the list and gives the counters, and the zustand store only keeps the filter of the list, so it moves into `src/domains/todos/features/todo-list/` and `src/domains/todos/shared/features/todos/lib/todosSelectors.ts` goes. The server-state example drops the store double of `test/support/mocks/`, the component test of `TodoStatsContainer` that loaded it and the integration test of the store, since no component reads the zustand store any more.

## forms

It adds `react-hook-form`, `@hookform/resolvers`, `zod` and `@brutalway/oxlint-config-react-hook-form`, which reports a `useForm` without `zodResolver` and any validation passed to `register` or a `Controller`. With the example, the title fields go through `useForm` and a `TodoDraftSchema`. Without this option, the same fields show the same error through a plain hook.

## i18n

`en`, the default, goes through i18next in English only: the texts are in the `locales/en/` folder of each feature and the components call `t()`, so adding a language later means adding its folder.

`none` leaves i18next out, for an app that will only ever speak one language: the components hold their English text, to replace with the language of the app, and there is no `locales/` folder, no `npm run messages` and no lint rule against text written in JSX.

`en-fr` adds French next to English: a `fr/` folder beside each `locales/en/` and a `language-switch` feature with English and Français buttons. The language is saved in a `language` cookie. On the server, `requestLanguage.ts` reads it, or the first language of `Accept-Language` the project has, so the page, `<html lang>` and the title come in that language. The switch sets the cookie and calls `router.refresh()`. `i18next-cli status` fails when French misses a key, and with `e2e` and the example, `language.spec.ts` in `test/e2e/` runs axe in French.

The default follows `--level`: `none` for `permissive` and `rigorous`, `en` for `brutal`.

## react-compiler

`next.config.ts` sets `reactCompiler: true`, with `babel-plugin-react-compiler`, and `useMemo`, `useCallback` and `memo` imported from `react` are reported. Vitest runs without it, and the e2e tests run the compiled build.

## analytics

Both values add `analyticsTracker.ts` to an `analytics` shared feature in the `shared/features/` folder of `src/`, the only place where events leave the app, and `@brutalway/dependency-cruiser-config` keeps analytics SDKs inside it. Every project sends `app_opened` at startup from `instrumentation-client.ts`, at the root of `src/`, and the example also calls `analyticsTracker.track('todo_added')`.

- `module`: the client dispatches an `analytics` event on `window`, for whatever tool you plug in
- `posthog`: it adds `posthog-js`, the client sends the events when `NEXT_PUBLIC_POSTHOG_KEY` is set and never during server rendering, and `src/proxy.ts` lets the PostHog hosts through its Content Security Policy

## unit-tests

Without it, `test/unit/`, `test/integration/`, `test/support/` (the doubles), `vitest.config.ts`, `vitest.setup.ts`, Vitest, `@brutalway/oxlint-config-testing` (and `testingConfig` in `oxlint.config.ts`) and the `test`, `test:unit` and `test:watch` scripts are removed, along with the entry of `knip.json` that reads `test/support/mocks/` and the test step of the CI workflow. `--component-tests` and `--coverage` need it, and the e2e tests stay with `--e2e`. check-tree still checks `test/unit/`, so a test added later goes at the path of its source.

## component-tests

Without it, the `.test.tsx` files of `test/unit/` and `test/integration/`, the `component` project of `vitest.config.ts`, the `test:component` script, `@vitest/browser-playwright`, `playwright` and `vitest-browser-react` are removed. The store double of `test/support/mocks/` and its entry in `knip.json` go with them, since only the component test of `TodoStatsContainer` loaded it. The unit tests, the `.test.ts` files of `test/unit/`, stay.

## coverage

`npm test` runs `vitest run --coverage` with `@vitest/coverage-v8` and fails under 90 % coverage of the presenters, pure functions, selectors and stores. `src/app/`, `src/proxy.ts` and the `requestX.ts` files are left out, and `coverage/` is ignored by git and Prettier.

## e2e

Without it, `test/e2e/`, `playwright.config.ts`, the `e2e` script, `@playwright/test`, `@axe-core/playwright` and `@brutalway/playwright-fixtures` are removed, along with the e2e job of the CI workflow.

## package-manager

`pnpm` writes the project for pnpm: a `packageManager` field in `package.json`, a `pnpm-workspace.yaml` that holds the build scripts allowed to run, the overrides and `saveExact`, and every command of the hook, the CI workflow, the scripts and the docs written with `pnpm`. `pnpm-lock.yaml` replaces `package-lock.json`, and `.npmrc` goes. create-brutal runs `pnpm install` when it installs, so pnpm has to be installed first: `npm install --global pnpm`.
