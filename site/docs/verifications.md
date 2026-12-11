# Verifications

Everything below runs locally and in the pre-commit hook.

## TypeScript

`tsc` runs twice: on the production code (`tsconfig.app.json`) and on tests and configs (`tsconfig.test.json`). Both extend `@brutalway/tsconfig/react-vite.json`, which turns on `strict` plus `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature` and `exactOptionalPropertyTypes`. `tsconfig.app.json` sets `lib` to ES2024 itself, for `toSorted` and `toReversed`, until the site moves to the release of `@brutalway/tsconfig` that does it.

## Lint

`oxlint.config.ts` extends `@brutalway/oxlint-config-react-vite`, which brings the TypeScript base, the React, zustand and Vitest configs. Each package README details its rules. The main ones:

- no comments anywhere, tests included (directives like `oxlint-` and `@ts-expect-error` are allowed)
- no relative imports: `@/` in `src/` and `test/`. Root config files are the only exception
- no `index.ts`, no `export *`, no `types.ts` without a domain, file names in camelCase or PascalCase
- an exported type lives in an `XTypes.ts`, an exported constant in an `XConfig.ts`. Functions, classes and objects holding functions (like `todosActions`) can live anywhere
- a file with a single export is named after it
- `xStore.ts` exports only `xStore` and `xActions`
- a component types its props with a named `XProps` type, and callback props are named `onX`
- no orchestrator (`XContainer`, `XLayout`, `XPage`) in a `shared/`, at any depth: the components that read shared state belong to a feature
- a hook lives in a `useX.ts` that only exports hooks, a `xSelectors.ts` only exports `selectX` functions
- one way to write each thing: function declarations, `type` over `interface`, `for...of` over `forEach`, `curly` only for multi-line blocks
- in tests, `it()` inside a `describe`, `toStrictEqual` over `toEqual`, typed mocks (`vi.fn<() => void>()`)

## Dependencies

dependency-cruiser checks the direction of imports. The rules come from `@brutalway/dependency-cruiser-config`, and `.dependency-cruiser.cjs` only adds the parser options:

- `src/shared/` imports no feature, a shared feature never imports another shared feature, no feature imports `src/app/`
- a feature never imports another feature
- a sub-feature imports neither its siblings nor its feature root, only the shared features of its feature `shared/`, at every nesting level, and features nest at most ten levels deep
- a presenter reaches no store, no `xClient.ts`, no zustand and no react-query through any chain of imports, and imports no orchestrator
- a store lives at the root or in the `stores/` folder of its level
- no cycles, no import of a test file or a devDependency from production code

## Tree

`check-tree` (`@brutalway/check-tree`) rejects empty folders and kind folders (`components`, `hooks`, `lib`...) holding a single file. One file of a kind stays at the root of its folder, two or more go in the kind folder. Inside `components/`, the same goes for `orchestrators/` and `presenters/`. Tests live in `test/unit/`, at the path of their source: `src/features/docs/lib/docTitle.ts` is tested by `test/unit/features/docs/lib/docTitle.test.ts`, and `check-tree` rejects a test left in `src/`, a test with no source and a folder of `test/` other than `unit/`, `integration/`, `e2e/` and `support/`. `src/shared/features/` holds one folder per shared feature: a file of a shared feature that a single feature uses is rejected, and so is a shared feature whose files form two groups that never import each other. It also rejects two CSS files outside a `styles/` folder.

## Repository

`check-repo` (`@brutalway/check-repo`) checks that every dependency of every tracked `package.json` is pinned to an exact version.

`check-doc-links --local` (`@brutalway/check-doc-links`) runs the offline checks on every Markdown file of the repository, without any request:

- every relative link in a doc still points to an existing file
- every fragment of a link matches a heading or an anchor of its target
- every path in backticks that starts with one of the `docLinks.pathPrefixes` of `package.json` still exists

The prefixes are `src/`, `e2e/`, `docs/`, `.github/` and `.claude/`, because they depend on this repository's folders. Paths are resolved from the repository root, so the docs always write full paths like `src/app/App.tsx`.

knip (`knip.json`) rejects exports nobody imports, unused files, unused dependencies and packages used without being declared. `@swc/core` is ignored because dependency-cruiser loads it by name.

## Tests

| Kind | What it tests | Where | Command |
|---|---|---|---|
| Unit | a pure function, a selector | `test/unit/`, mirroring the path of its source | `npm run test:unit` |

Find elements by role and accessible name, wait with retrying assertions, never with a timeout.

Before keeping a test, break the code it protects and watch it fail.
