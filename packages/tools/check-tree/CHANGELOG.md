# @brutalkit/check-tree

## 0.21.1

### Patch Changes

- 1863e84: The bundled message texts move from `messages.json` at the package root into `src/`, so the published files list only `dist`.

## 0.21.0

### Minor Changes

- 84c1ce5: Bound an integration test with a platform suffix to the graph of its platform: the entry is the platform variant when it exists, and each import counts as its platform variant.

## 0.20.2

### Patch Changes

- e6e9caf: The `integration-bound` rule relaxes, so nothing that passed is reported now. A test of `test/integration/` may import at runtime any `*Store.ts` of the checked folder besides its entry and the entry's direct imports, to seed and read the state with `setState` and `getState`. A unit test keeps its limit: it uses the double of the store. The message of the rule names the stores among what is free.

## 0.20.1

### Patch Changes

- c462216: The README no longer says that `integration-bound` needs `parser: 'swc'`: it needs the `type-only` tag, which the default parser gives up to TypeScript 6 (check-tree forces `tsPreCompilationDeps: true`) and `parser: 'swc'` gives on TypeScript 7.

## 0.20.0

### Minor Changes

- a200118: check-tree now reads `test/integration/` and `test/support/mocks/`. `test/integration/` mirrors `src/` like `test/unit/` and gets the same checks (`orphan-test`, `empty-folder`, `not-a-test`). `integration-bound` is new: an integration test that imports at runtime a file that is neither its entry nor imported directly by its entry fails, and the rule needs `parser: 'swc'` in the dependency-cruiser config. A double of `src/<p>` must live at `test/support/mocks/<p>`: `orphan-mock` reports one with no source, `not-a-double` a file that is not `.ts` or `.tsx`, `orphan-package-mock` a double of `test/support/mocks/node-packages/<package>.ts` whose package is not in `package.json` (a file named `@scope.ts` there included), `nested-package-mock` a file nested deeper than a package path, and `empty-scope-folder` an `@scope/` folder with no double. The new rules start at 0 for check-exceptions: fix the violations, or record the count under `newRules`, as the [upgrade guide](https://github.com/Elnop/brutalway/blob/main/docs/guides/upgrade.md#dependency-cruiser-config-0170-check-tree-0200-and-oxlint-config-testing-010-test-folders) says.

## 0.19.2

### Patch Changes

- 7aaa0f6: check-tree stops with a message when the folder it is given holds a src/ folder, such as the project root, instead of running the shared checks on paths that never match and reporting nothing.

## 0.19.1

### Patch Changes

- 169321b: The message for a misplaced folder in a feature names `shared/features/` as the place of a shared feature, and the README example of a `shared/` folder with several groups uses `shared/features/utils`.

## 0.19.0

### Minor Changes

- 132f69c: Explicit domains in the layout: `src/` holds `app/`, `features/`, `shared/` and `domains/`, a domain holds `features/`, `shared/` and `domains/`, and a `shared/` holds `features/` and `domains/` only, so shared features move to `shared/features/<x>/`. A feature holds no `domains/` folder. New rule `layer-root-files` for a file at the root of a domain, of a `features/` or of a `domains/`. Breaking: `src/shared/<x>/` is now reported as `not-a-layer`, rename it to `src/shared/features/<x>/`. `shared-consumers` counts a feature, a domain (nested or not) or a shared feature of the owner as one consumer, reads the members of `shared/domains/` as shared features, and asks a root shared feature used by a single domain to move into that domain's `shared/features/`.

## 0.18.2

### Patch Changes

- 4cd390d: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.18.1

### Patch Changes

- 460bb1f: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.18.0

### Minor Changes

- 69b63e1: A unit test may have a JSON source: `test/unit/<path>/messages.test.ts` has `src/<path>/messages.json` as its source and is no longer reported as an `orphan-test`.

## 0.17.0

### Minor Changes

- fd3ed6d: check-tree reports a file in a `styles/`, `types/` or `configs/` folder that is not of the kind the folder holds (`*.css` except `*.module.css`, `*Types.ts`, `*Config.ts` and `*Config.test.ts`), in `src/` and in `test/`; fix it, or list it with `--write-known-violations` or under `newRules` of check-exceptions. The new rule is `kind-folder-content`.

## 0.16.1

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.

## 0.16.0

### Minor Changes

- bcea884: A `locales/` folder is accepted in a feature or a shared feature, and checked: it holds one folder per language, named like `en` or `fr-CA`, and nothing else, and a language folder holds `.json` files only. It is the one folder that may hold a single child, since a project can have a single language. A project with no `locales/` folder has nothing to do. Three rules join the ones a known-violations file can list: `locales-file`, `not-a-language-folder` and `not-a-locale-file`.

## 0.15.0

### Minor Changes

- cee7a62: check-tree adds five rules on the tests, which now live in `test/unit/` at the path of their source instead of next to it. A `.test.ts` or `.test.tsx` under `src/` is reported with the path it moves to (`test-in-source`), and so is a test of `test/unit/` whose source is not at the mirrored path (`orphan-test`, with the `git mv` to run when a single folder holds a source of that name). The other three rules report a folder of `test/unit/` that `src/` does not have (`orphan-test-folder`), a file of `test/unit/` that is not a test (`not-a-test`) and a folder of `test/` other than `unit/`, `e2e/` and `support/` (`not-a-test-folder`). To adopt them, run `npx check-tree src --fix`, which makes the moves, then point the test runner at `test/`. A project that moves later can write the new violations with `--write-known-violations`.

  The tests no longer have an exception in the other rules. Under `src/` they count in the kind folders, and the shared-feature rules no longer look for them, since `test/unit/` is outside the checked folder.

## 0.14.1

### Patch Changes

- e07e3d1: The message for a file of a shared feature with a single consumer says to move it with the tests that import it: dependency-cruiser checks their imports, so a test left behind breaks a `no-cross-sub-*` rule right after the move.

## 0.14.0

### Minor Changes

- 3e15b41: `--shrink-known-violations` deletes the entries of `.check-tree-known-violations.json` that no longer happen and lowers the counts that went down, without adding new violations. check-tree now also fails on an entry whose count is higher than the current one: run `npx check-tree src --shrink-known-violations` once after the bump.

## 0.13.0

### Minor Changes

- 1bc47e5: `.check-tree-known-violations.json` lists `{ "rule", "path", "count" }` objects instead of the printed messages. An entry stays known while its rule fires on the same path with a count no higher than the one written, so adding a file to a shared feature already listed, or fixing one of its groups, no longer turns it into a new violation. The old format is refused: run `check-tree src --write-known-violations` to rewrite the file.

## 0.12.0

### Minor Changes

- 2b81eb2: The messages say "shared feature" for a folder of a `shared/`, where they said "slice", "kind folder" where the docs also said "category folder", and "entry points" for the files at the root of `src/`. `split it into one slice per group` becomes `split it into one shared feature per group`, and `shared/ holds one folder per slice` becomes `shared/ holds one folder per shared feature`. The terms are defined in the new glossary of the docs, `docs/reference/glossary.md` in the brutalway repository.

  A `.check-tree-known-violations.json` file holds the printed messages, so its entries no longer match: run `npx check-tree src --write-known-violations` once after the upgrade, and check that the diff only changes words.

## 0.11.0

### Minor Changes

- ffa7dbf: A test is never a consumer of a file of `shared/`, wherever it sits. `src/shared/dates/format.ts`, imported by `src/features/cart/Cart.tsx` and by `src/features/orders/ordersSelectors.test.ts`, now gets `src/shared/dates/format.ts is only used by src/features/cart: move it into src/features/cart`. Once the file moves, the test of `orders` fails `no-cross-feature`: it tests code `orders` does not use. A file that only tests import still passes check-tree, and `knip --production` reports it.

## 0.10.1

### Patch Changes

- a942769: A platform variant gets the consumers of its base in the rule on `shared/`. dependency-cruiser resolves `@/shared/theme/lib/alert` to `alert.ts`, so `alert.web.ts` had no importer, and a file that only `alert.web.ts` imported was reported as used by the one feature that imported it elsewhere: `src/shared/theme/alertStore.ts is only used by features/shell`.

## 0.10.0

### Minor Changes

- 8c8730f: A platform variant (`X.web.ts`, `X.ios.tsx`, `X.android.ts`, `X.native.ts`) goes with `X.ts`, whether that file exists or not: it has the kind of `X.ts`, counts as one file with it in the grouping and single-child rules, and sits in its group in the import graph of a slice. `--platforms`, and the `platforms` option of `treeViolations` and `sharedViolations`, replace the list of platforms.
- 381f15b: check-tree reads its options from the `"check-tree"` key of the `package.json` in the current folder: `categories`, `rootEntries` and `platforms`. A flag wins over its key. `npm run check` and the agent hook then check the tree with the same options without repeating them in two commands.

## 0.9.0

### Minor Changes

- ddfff38: check-tree reads `.check-tree-known-violations.json` from the current folder when it exists, and stops reporting the violations listed there. A violation missing from the list still fails, and so does an entry that no longer happens, so the list can only shrink. `--write-known-violations` writes the current violations to that file.

## 0.8.0

### Minor Changes

- f15ffc6: `src/shared/` and `src/shared-features/` merge into a single `shared/` split into slices, at any depth. A `shared/` holds one folder per slice and no file, a slice is laid out like a feature, and `shared-features/` is no longer a layer. The consumers rule covers every slice: a file of a slice, or a whole slice, used by a single feature is reported, which the slices of `shared-features/` used to escape. A new rule asks the files of a slice, tests aside, to form one group in the import graph: `src/shared/utils holds 3 groups of files that never import each other (errorMessage.ts) (isRecord.ts) (packageRoot.ts): split it into one slice per group`. `sharedViolations` returns both.

  To migrate, rename `shared-features/<x>/` to `shared/<x>/`, move each file of the old `shared/` into a slice named after its concept, and split each slice the way check-tree lists its groups.

### Patch Changes

- 3bce77b: `app/` belongs to the router: its files stay where they are, whatever their kind. `src/app/` holding `sitemap.ts`, `robots.ts` and `manifest.ts` (Next.js), or `hello+api.ts` and `+middleware.ts` (Expo Router), used to be told to move them into `lib/`, where the router no longer finds them. Empty folders under `app/` are still reported.
- 123dc8e: The check on `shared/` gives its paths from the parent of the checked folder, like the folder checks. `check-tree packages/ws/src` used to print `src/features/stock/lib holds a single child` next to `packages/ws/src/shared/seul.ts is only used by packages/ws/src/features/panier`, and `./src/` with a trailing slash was not matched at all.

## 0.7.0

### Minor Changes

- 99a9f44: check-tree rejects a file of a `shared/` folder that a single consumer uses. For `src/shared/`, a consumer is a feature or a shared feature. For the `shared/` of a feature, it is one of its sub-features, one of its sub shared features or its own files outside them. A file imported by another file of the same `shared/` gets the consumers of that file, and a test counts for the feature it sits in. To resolve the imports, check-tree reads the dependency-cruiser config of the current folder: `dependency-cruiser` is now a peer dependency, and check-tree stops with a message when the folder has no config. `@brutalway/check-tree/sharedViolations` runs this check from code.

### Patch Changes

- 422ddc9: A category folder whose files all belong to one group keeps them. `components/` with two presenters and nothing else used to ask for `presenters/`, then rejected `components/` for holding a single child.

## 0.6.0

### Minor Changes

- 5485d9e: check-tree rejects a folder the layout does not name. `src/` holds `app/`, `features/`, `shared-features/` and `shared/` next to its entry files, `src/shared/` holds kind folders only, and a feature or a shared feature, at any depth, holds kind folders, `features/`, `shared-features/` and `shared/`. A kind folder holds kind folders only, and `app/` is not checked. A concept folder like `src/shared/authentication/` now gets `src/shared/authentication is not a kind folder: src/shared/ holds no domain, move its files into lib/, types/, configs/... or into a shared feature`. `--categories` also sets the kind folders the layout accepts.

## 0.5.1

### Patch Changes

- 11f6d20: A function takes 4 parameters at most (`max-params`) and declares 5 local variables at most (`function-size/max-variables`), as in the Norminette of 42. Each name bound by a destructuring counts, a nested function is counted on its own, and tests are exempt. A project with longer signatures or more locals starts failing. The packages are rewritten to fit, with no change in behavior.

## 0.5.0

### Minor Changes

- 6c02dd7: `--root-entries` (`{ rootEntries: true }` for the function) leaves the files at the root of the checked folder where they are: a published package keeps one entry point per bin or export there, whatever their kind.
- afbf814: New `css-modules` value for the `styling` option on vite: each component of the example gets its own `X.module.css` next to it, and `happy-css-modules` writes the types of the class names so `styles.typo` fails `tsc`. Projects in plain CSS or CSS Modules now run stylelint with `@brutalway/stylelint-config`, a new package with three rules: `color-tokens` (a color is a `var()` of a custom property declared in `src/app/globals.css`, with the closest tokens in the message), `module-next-to-component` and `no-unused-class`. In a `.module.css`, classes are camelCase. check-tree leaves `X.module.css` next to its component instead of asking to move it into `styles/`, and the agent hook runs stylelint on each edited stylesheet.
- 0b57e92: New `server-state` option on vite, off by default: the example reads and writes its todos through TanStack Query against the routes of template-fastify. `todosClient.ts` parses each response with Zod, query keys come from `todosKeys`, cache windows from `src/shared/QueryConfig.ts`, and the zustand store only keeps the filter. `devApi.ts` answers `/api` from an in-memory list in dev and preview, or proxies it to `API_URL`.

  `@brutalway/oxlint-config-tanstack-query` is a new package: `query-key-factory` and `named-cache-windows`, plus `exhaustive-deps` and `stable-query-client` from `@tanstack/eslint-plugin-query`. `@brutalway/oxlint-config-react` only accepts `fetch` in an `xClient.ts` and never inside an effect. The `xSchemas.ts` convention moves from the Fastify config to the TypeScript base, so the front gets it too. dependency-cruiser keeps clients, query hooks and `@tanstack/react-query` out of presenters and stores, and check-tree learns `xKeys.ts` and the `keys/` folder.

## 0.4.0

### Minor Changes

- cd29bdf: Give HTTP clients (`xClient.ts`) and background workers (`xWorker.ts`) a place in the server conventions. check-tree groups them in `clients/` and `workers/`, and no longer counts `xEnv.ts` as a lib file. In the dependency-cruiser server config, a worker may import queries, only `src/app/` starts a worker (`workers-started-from-app`) and only a client imports `undici`, `axios`, `got`, `node-fetch` or `node:http(s)` (`http-in-clients`). `sqlite-in-queries` is renamed `database-in-queries` and also covers `pg`, `postgres`, `mysql2` and `better-sqlite3`. The Fastify oxlint config exempts clients and workers from the file-named-after-export rule, and allows `fetch` only in a client or a test.

## 0.3.0

### Minor Changes

- 8cdd0fe: Server files get their own kinds: `xRoutes.ts`, `xService.ts`, `xQueries.ts` and `xSchemas.ts` stay at the root of their folder while there is one of them and move into `routes/`, `services/`, `queries/` or `schemas/` from two on. They no longer count as `lib` files.

## 0.2.1

### Patch Changes

- 548743b: The repository moved to Elnop/elnop-tooling: homepage, bugs and repository URLs follow.

## 0.2.0

### Minor Changes

- New style rules tried in ft_linear_regression: one way to write type members, accessibility, loops, regexes and matchers, `onX` callback props and `useX.ts` hook files. Each config is typed as `OxlintConfig`, so a project with `exactOptionalPropertyTypes` can extend it. `check-tree` applies the `styles/` rule to components, orchestrators, presenters, hooks, types, configs, stores and lib files: one file stays at the root, two or more go in the kind's folder. `oxlint-config-typescript` refuses `xConfig.tsx` files.
