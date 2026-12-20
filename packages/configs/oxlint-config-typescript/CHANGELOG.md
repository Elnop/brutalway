# @brutalkit/oxlint-config-typescript

## 0.18.0

### Minor Changes

- 7a3f5fc: BREAKING: the exported entry `typescriptConfig` is now `typescriptPreset`, in `src/typescriptPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.

## 0.17.0

### Minor Changes

- From `rigorous` on, an array made only of string literals and joined, such as `['a b', 'c d'].join(' ')`, is reported like two literals joined with `+`: the text goes in a `.json` or `.md` file, or is shortened.

## 0.16.0

### Minor Changes

- 8486013: Count a tab as `tabWidth` columns in `line-width/max-len`, 2 by default, and add a `tabWidth` option to `typescriptConfig()`.

## 0.15.3

### Patch Changes

- bb3d370: Say that a type describing a class is an object `type` it implements, not an `interface`, which the config refuses.

## 0.15.2

### Patch Changes

- ddaa349: The `export-placement` message for an exported type says that a type describing a class goes in the types file as an interface of its shape, which the class implements.

## 0.15.1

### Patch Changes

- f8b3259: The line width rule relaxes, so nothing that passed is reported now. The exemption for a line that is only a module path extends to `jest.mock('<path>', () => require('<path>'))` and `vi.mock('<path>', () => import('<path>'))` on one line, and to the lines Prettier cuts it into: the path argument, `require('<path>'),`, `import('<path>'),` and `await import('<path>'),`. A mock line that holds other code, such as `jest.requireActual`, stays checked.

## 0.15.0

### Minor Changes

- f73105a: `export-placement` accepts an exported object whose members are typed mock calls (`{ send: jest.fn<typeof Real.api.send>() } satisfies typeof Real.api`, `vi.fn` too, one type argument and zero or one argument): such an object holds a function member. An object of untyped `jest.fn()` stays rejected. `oxlint-config-testing` already accepts this object form in a double, and a fixture now covers the one with no implementation.

## 0.14.0

### Minor Changes

- eb8f954: A typed mock function no longer needs an implementation: `export-placement` accepts `jest.fn<typeof f>()` and `vi.fn<typeof f>()` (one type argument, zero or one argument), and `double-types-its-source` accepts a `jest.fn` or `vi.fn` without an argument in a double and rejects more than one. With `resetMocks: true`, Jest wipes implementations before each test and the test configures the mock; under Vitest, `mockReset` restores the implementation given to `vi.fn`.

## 0.13.0

### Minor Changes

- b1e5b29: `export-placement` accepts an exported typed mock function with an implementation (`export const sendMock = vi.fn<typeof send>(() => ...)`, same with `jest.fn`): it holds behaviour, not a config value. Only a call to `jest.fn` or `vi.fn` with exactly one type argument and exactly one argument is allowed, so a bare `vi.fn()` or an untyped mock stays reported.

## 0.12.5

### Patch Changes

- 60bdac7: Exempt `import … from`, side-effect `import '…'` and `export … from` lines from `line-width/max-len`: the layout's paths make them long and Prettier cannot wrap a one-specifier import. Strings and code stay strict.

## 0.12.4

### Patch Changes

- de3dd3b: create-brutal: posthog-react-native 5 for the `--analytics posthog` option of react-native projects, @clack/prompts 1.9.0, and refreshed pins for react-hook-form, @tanstack/react-query, posthog-js, lucide-react, expo-file-system and the vite babel plugins. oxlint-config-typescript: eslint-plugin-sonarjs 4.2.3.

## 0.12.3

### Patch Changes

- f02c619: @oxlint/plugins 1.96, tested against oxlint 1.96: the two must stay on the same version, or the Rule types of rule tests no longer match
- Updated dependencies [f02c619]
  - @brutalway/eslint-plugin-file-named-after-export@0.2.4

## 0.12.2

### Patch Changes

- 4cd390d: Unit tests move to test/unit, mirroring src; latest @brutalway tools
- Updated dependencies [282f7b3]
  - @brutalway/eslint-plugin-file-named-after-export@0.2.3

## 0.12.1

### Patch Changes

- e2b310b: `typescript/no-namespace` allows type-only declarations, such as `declare global { namespace NodeJS { ... } }` for environment variables; namespaces that emit code stay forbidden.

## 0.12.0

### Minor Changes

- 3b37aa8: The base config rejects the syntax that has a sourced reason to be forbidden, at every level: `==`, `var`, a `let` never reassigned, `eval`, `with`, a `case` that falls through, an assignment in a condition, a chained assignment, a thrown literal, `for...in` and TypeScript namespaces.

## 0.11.2

### Patch Changes

- 788ea85: The error of an unknown rigor level names the level that was passed, and the README says which limits each level has.

## 0.11.1

### Patch Changes

- f7b4058: The `brutal` level has no limit of lines per file any more, as before levels existed: it limits a file by its number of functions. Only `rigorous` caps a file at 300 lines.

## 0.11.0

### Minor Changes

- 2578321: `typescriptConfig` is now a function that takes a rigor level, `'permissive'`, `'rigorous'` or `'brutal'` (the default, with the limits it had). The permissive level has no size limit, the rigorous level has the limits of a company codebase (50 lines per function, 300 per file, 120 columns). The line width belongs to the level, so `lineWidthConfig` and the `@brutalway/oxlint-config-typescript/line-width` export are removed. Call `typescriptConfig()` first in `extends`, before the configs of a framework, which will stop including it. A `xConfig.ts` file may now export one config factory named `xConfig`.

## 0.10.1

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.
- Updated dependencies [0d60dbd]
  - @brutalway/eslint-plugin-file-named-after-export@0.2.2

## 0.10.0

### Minor Changes

- bcea884: A new export, `@brutalway/oxlint-config-typescript/line-width`, holds `lineWidthConfig`, a config of its own that `typescriptConfig` does not extend, so no project changes until it adds it to `extends`. It fails on any line of more than 100 columns, with no exception, and on a string cut into pieces: a backslash at the end of a line, two literals joined with `+` on one line or over several, and `+` between a string and a value. A text that does not fit is shortened, or moves into a `.json` or `.md` file.

## 0.9.0

### Minor Changes

- 1371ca6: The end-to-end tests move from `e2e/` to `test/e2e/`, next to `test/unit/` and `test/support/`. The overrides that relax the naming, placement, length and component rules for them, and the `node` env of next and react-vite, now apply to `test/e2e/**` and no longer to `e2e/**`. Move the folder with `git mv e2e test/e2e` and point `testDir` of `playwright.config.ts` at it.

## 0.8.3

### Patch Changes

- 75ff7d8: `@ts-ignore` and `@ts-nocheck` are reported, and a `@ts-expect-error` needs a description (`typescript/ban-ts-comment`). `new Function('...')` is reported like `eval` (`no-new-func`), and so is a string of code passed to `setTimeout` or `setInterval` (`typescript/no-implied-eval`, with `--type-aware`).

## 0.8.2

### Patch Changes

- 804599c: export-placement looks through `as const` and `satisfies`: `export const queryKeys = { ... } as const` holding functions is a factory, not a constant. An object of plain values is still reported, with or without them.

## 0.8.1

### Patch Changes

- da1eb39: export-placement accepts an exported object that holds a function at any depth, such as a query key factory made of nested objects, instead of only at its first level. An object of plain values, nested or not, still belongs in an `XConfig.ts`.
- 1fe73e5: `no-console` is off in `logger.ts` and `xLogger.ts`, so a project can write the one logger the rest of its code goes through without a suppression.

## 0.8.0

### Minor Changes

- cfb4ed7: The file-name blocklist follows the single `shared/` of `@brutalway/dependency-cruiser-config` and `@brutalway/check-tree`: no orchestrator (`XContainer.tsx`, `XLayout.tsx`, `XPage.tsx`) and no `xRoutes.ts` in a `shared/`, at any depth, instead of under `shared-features/`. A project still on `shared-features/` loses that check until it moves to `shared/`.

## 0.7.0

### Minor Changes

- e36f05c: `export default` is rejected (`import/no-default-export`), so each module is imported under the name it exports. The files a tool loads by their default export are exempt: `*.config.ts`, `*.config.mts`, `plugin.ts`, `xPlugin.ts`, `.d.ts` files and `fixtures/`. A project that exports a default from any other file starts failing.

## 0.6.0

### Minor Changes

- c438506: A function holds 25 lines at most, blank lines and comments not counted, and nests blocks and callbacks 3 levels deep at most (`max-lines-per-function`, `max-depth`, `max-nested-callbacks`), as in the Norminette of 42. Tests have no length limit. A project whose functions are longer starts failing. In the vite example, `TodoItem` is split into `TodoItemCheck` and `TodoItemActions`, the list moves to `TodoItems`, and `TodoInput` and `TodoEditor` share `TitleInput` and `TitleError` from `src/features/todo-list/shared/presenters/`.
- 13485ca: A file declares 5 top-level functions at most (`function-size/max-functions`), as in the Norminette of 42: function declarations and functions assigned to a top-level `const`, exported or not. Nested functions, callbacks and object methods do not count. A project with a file of 6 functions starts failing. The packages move their helpers into files of their own, with no change in behavior. With `server-state`, the in-memory API of the vite example is split into `devApi.ts`, the Vite plugin, and `devApiRoutes.ts`, which answers each route from a table.
- 11f6d20: A function takes 4 parameters at most (`max-params`) and declares 5 local variables at most (`function-size/max-variables`), as in the Norminette of 42. Each name bound by a destructuring counts, a nested function is counted on its own, and tests are exempt. A project with longer signatures or more locals starts failing. The packages are rewritten to fit, with no change in behavior.

## 0.5.0

### Minor Changes

- f1b60f3: `@brutalway/oxlint-config-typescript` reports a function whose cognitive complexity is above 15 with Sonar's own rule, `sonarjs/cognitive-complexity`. The whole `eslint-plugin-sonarjs` does not load under Oxlint with TypeScript 7, so a small plugin loads the file of that rule alone, from an exact version of the package.

  `@brutalway/oxlint-config-react` adds rules taken from bedrock: no array index as a `key`, `localStorage` and `sessionStorage` only in an `xStorage.ts` file, no `useX.tsx` hook file, no formatting (`toFixed`, `Intl`, `sort`, `filter`, `reduce`...) in a presenter, an orchestrator that calls at least one hook, and at most 6 props per component.

  `@brutalway/oxlint-config-i18next` leaves test files alone, since they pass literal props to what they render.

  New `coverage` option on vite, off by default, which needs component tests: `npm test` runs `vitest run --coverage` and fails under 90 % of presenters, pure functions, selectors and stores. With `i18n`, `LanguageSwitch.tsx` gets its component test, and `languagePreference.ts` becomes `languageStorage.ts`.

- 0b57e92: New `server-state` option on vite, off by default: the example reads and writes its todos through TanStack Query against the routes of template-fastify. `todosClient.ts` parses each response with Zod, query keys come from `todosKeys`, cache windows from `src/shared/QueryConfig.ts`, and the zustand store only keeps the filter. `devApi.ts` answers `/api` from an in-memory list in dev and preview, or proxies it to `API_URL`.

  `@brutalway/oxlint-config-tanstack-query` is a new package: `query-key-factory` and `named-cache-windows`, plus `exhaustive-deps` and `stable-query-client` from `@tanstack/eslint-plugin-query`. `@brutalway/oxlint-config-react` only accepts `fetch` in an `xClient.ts` and never inside an effect. The `xSchemas.ts` convention moves from the Fastify config to the TypeScript base, so the front gets it too. dependency-cruiser keeps clients, query hooks and `@tanstack/react-query` out of presenters and stores, and check-tree learns `xKeys.ts` and the `keys/` folder.

### Patch Changes

- 5aad351: `interface` is accepted inside `declare module '…'`, the only way TypeScript merges a declaration into a package's types (`FastifyRequest`, i18next's `CustomTypeOptions`). `declare namespace` is still reported.
- Updated dependencies [4ccbc63]
  - @brutalway/eslint-plugin-file-named-after-export@0.2.0

## 0.4.0

### Minor Changes

- abcac8c: The file-name blocklist now lives only in the TypeScript base, which also rejects orchestrators and routes under `shared-features/`. In `@elnop/oxlint-config-react-vite`, the base extended through the zustand config replaced the React config's blocklist, so `XContainer.tsx` files under `shared-features/` went unreported.

## 0.3.1

### Patch Changes

- 548743b: The repository moved to Elnop/elnop-tooling: homepage, bugs and repository URLs follow.
- Updated dependencies [548743b]
  - @elnop/eslint-plugin-file-named-after-export@0.1.2

## 0.3.0

### Minor Changes

- New style rules tried in ft_linear_regression: one way to write type members, accessibility, loops, regexes and matchers, `onX` callback props and `useX.ts` hook files. Each config is typed as `OxlintConfig`, so a project with `exactOptionalPropertyTypes` can extend it. `check-tree` applies the `styles/` rule to components, orchestrators, presenters, hooks, types, configs, stores and lib files: one file stays at the root, two or more go in the kind's folder. `oxlint-config-typescript` refuses `xConfig.tsx` files.

## 0.2.0

### Minor Changes

- Named functions must be declarations, an `if` without braces must fit on one line, `interface` is refused outside `declare global`, and a `switch` over a union must cover every case.
