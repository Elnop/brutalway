# Upgrade brutalway

A new version of a `@brutalway/*` package can add a rule, change a default or change a message. A new version of a template can move files, add a check or change a config. This guide covers both.

## After bumping a package

The templates pin every dependency to an exact version, so a bump is a change to `package.json` you make on purpose, in a pull request of its own:

1. Read what changed: each package has a GitHub release, such as [`@brutalway/check-tree@0.13.0`](https://github.com/Elnop/brutalway/releases/tag/%40brutalway%2Fcheck-tree%400.13.0), with the text of its changesets. A release that adds a rule or changes a default says so, and says what to do in a project.
2. Run `npm run check`.
3. For each new error, fix the code, or record it as an exception if the fix is a refactor of its own. A rule that did not exist on the main branch starts at 0 for check-exceptions: write the number of violations under `newRules` in `package.json` in that pull request, and delete the entry once it is merged into the main branch, as the [check-exceptions README](../../packages/tools/check-exceptions/README.md) says.
4. When a release changes the format of an exception list, rewrite the list with the new version of the tool. check-tree 0.13.0 did so for `.check-tree-known-violations.json`: run `npx check-tree src --write-known-violations` once, check in the diff that no entry was added and no count raised, and commit it. check-tree 0.14.0 fails on a count higher than the current one: run `npx check-tree src --shrink-known-violations` once and commit the diff.

Bump the packages one at a time when you can: a pull request that bumps one package and fixes what it reports is easy to review, ten bumps at once are not.

When a new rule rejects code you think is right, do not disable it in silence. Open an issue with the package, its version, the smallest code that shows it and the message.

## check-tree 0.19.0 and dependency-cruiser-config 0.15.0: shared/features

Both packages bring explicit domains and a breaking move: a shared feature lives in `shared/features/<x>/` at every level, so `src/shared/<x>/` becomes `src/shared/features/<x>/`, and so does the `shared/<x>/` of a feature. Bump the two together, then:

1. Move each shared feature with the loop of [Move the shared features into shared/features](move-to-the-layout.md#move-the-shared-features-into-sharedfeatures), in `src/shared/` and in the `shared/` of every feature, and move `test/unit/` the same way.
2. Fix the imports: with aliases, only the files that import a moved file change.
3. Rewrite the paths of `.check-tree-known-violations.json` and the globs of `.jscpd.json` and `knip.json` that name a moved folder, and update the baseline of dependency-cruiser the same way. Check in the diff that no entry was added and no count raised.
4. Run `npm run check`. The new rules, `sub-feature-only-from-parent`, `domain-shared-private` and `domain-shared-not-to-features`, start at 0 for check-exceptions: a project that already imports sub-features from `src/app/` fixes them, or turns the parent into a domain.

In a project made with `npm create brutal@latest`, `npx create-brutal@latest update` does the moves. If it warns that `devDependencies.@brutalway/check-tree` or `devDependencies.@brutalway/dependency-cruiser-config` kept the project's value, because you changed the pins by hand, set them to 0.19.0 and 0.15.0 or later before `npm install`.

## dependency-cruiser-config 0.16.0: feature-shared-private

`feature-shared-private` reports an import of the `shared/` of a feature, of a sub-feature, of a member or of a shared feature from outside that feature or shared feature. Its sub-features and its test mirror (`test/unit/<same path>/`) may import it. Until 0.15.0 only the `shared/` of a domain was checked, so `src/app/` or another feature could reach `src/features/f/shared/features/s/`. The rule starts at 0 for check-exceptions: fix the violations, or record the count under `newRules` if the fix is a refactor of its own, as step 3 above says.

For an import from `src/app/`, import the feature itself (its orchestrator), never its `shared/`: moving the shared feature up to `src/shared/features/` would break `app-only-to-features`. For an import between features, either move the importer inside the feature that owns the `shared/`, or move the shared feature up to the `shared/features/` where both the importer and the feature reach it, then update the imports and `test/unit/` the same way.

## dependency-cruiser-config 0.17.0, check-tree 0.20.0 and oxlint-config-testing 0.1.0: test folders

Every import of `src/` from `test/` now has a named status, and a checker enforces each one. Bump the three together, add `testingConfig` to the oxlint config, then run `npm run check` and read each error as the status the import should have. A project that already follows the layout of the templates sees few errors, a test suite that mocks and imports freely sees many.

The five statuses, with the usual way to reach each one:

1. **The unit itself.** `test/unit/<p>.test.ts` imports `src/<p>` at runtime, a platform variant of it, and its own `.json` (`messages.json` for `messages.ts`), plus value kinds and types (`unit-test-own-source`). A test that drives several files moves to status 5 or gets a double for the others.
2. **A value kind.** `xConfig.ts`, `xTypes.ts`, `xKeys.ts` and `xError.ts` files are importable by any test: configuration values, types, query key factories, error classes (`instanceof` needs the real class). Such a file imports from `src/` only types, other value kinds and `.json` files (`value-kinds-are-leaves`). See the two points below before bumping.
3. **A test double.** A fake of a `src/` module is a file of `test/support/mocks/` at the path of its source: the double of `src/features/cart/cartTotal.ts` is `test/support/mocks/features/cart/cartTotal.ts`. It starts with `import type * as Real from '@/features/cart/cartTotal'` and types its fakes against it, so a changed signature breaks `tsc` (`testing/double-types-its-source`). It imports from `src/` only types, value kinds and `.json` files (`test-support-no-src-runtime`; only a builder of `test/support/builders/` may import the runtime of `src/`, to build test inputs from real pure code), and check-tree reports one whose source does not exist (`orphan-mock`).
4. **A type.** `import type` of anything of `src/` is allowed anywhere in `test/`.
5. **A direct dependency of an integration test.** `test/integration/<p>.test.ts` mirrors one source file, its entry, like `unit/`. It may import at runtime that entry and the files the entry imports directly, plus the three statuses above. A hook driven with its real store is the typical case: the hook is the entry and the store its direct dependency. check-tree reports a file out of that bound (`integration-bound`) and needs `parser: 'swc'` in the dependency-cruiser config, which the templates set. `test/integration/` follows the layer rules like `test/unit/`, and the runners have to pick it up next to `test/unit/` (vitest `include`, jest `testMatch`, the glob of `node --test`).

A collaborator the code receives as a parameter, a service handed to fastify routes for instance, is not a dependency of the entry: the test stays in `unit/` and passes a fake built in `test/support/`, typed with `import type`.

### Two things that change meaning

- **`*Config.ts` holds values only.** A file that assembles the application, importing routes and services at runtime, is not a config: rename it with a name that is not a value kind, for example a `*Config.ts` that assembles the app becomes `createApp.ts`, which exports a function (an exported constant would be pushed back to an `xConfig.ts` by oxlint-config-typescript), and fix its imports. Before, a unit test could import it, and the whole app with it.
- **`*Keys.ts` and `*Error.ts` also match runtime files.** There is no boundary in the suffix, so `useHotKeys.ts`, `loadConfig.ts` and `reportError.ts` count as value kinds: a unit test may now import them, and they must be leaves. If the file is not a value, rename it so that it has no such suffix: `useHotKeys.ts` becomes `useHotkeys.ts`, `logError.ts` becomes `reportFailure.ts`, `reportError.ts` becomes `notifyFailure.ts`, `loadConfig.ts` becomes `readSettings.ts`. If it is one, write it with imports of types, other value kinds and `.json` files only.

The `.json` files of `src/` are importable by the value kinds and by `test/support/`. The setup files of the runners at the root (`jest.setup.ts`, `vitest.setup.ts`) follow the rule of `test/support/`: they import from `src/` only types, value kinds and `.json` files, so a setup that calls `createI18n` or any other runtime code of `src/` is reworked, with i18next from npm plus the JSON and the config, or with a double. A file of `test/` imports local files only from `src/` and `test/` (`test-imports-src-and-test-only`).

### Put a double in place

Create the double, then wire it in the test. A double has one of two forms, and every export of it is typed against the export of the same name of its source (`testing/double-types-its-source`):

- **A function declaration that owns its state**, with `satisfies` tying it to the real signature. Use it for a fake with behaviour: an in-memory store, a lookup table, anything the unit reads back. It is the only form for `node:test`.
- **A typed mock function** (oxlint-config-typescript 0.13.0 and oxlint-config-testing 0.2.0 or later), `export const cartTotal = jest.fn<typeof Real.cartTotal>()` with `import { jest } from '@jest/globals'`, or `export const cartTotal = vi.fn<typeof Real.cartTotal>(implementation)` with `import { vi } from 'vitest'`. Use it for a double each test configures: the test sets the return value it needs and asserts on the calls. The call has exactly one type argument, `typeof Real.<same name>`, and at most one argument. The global form of `@types/jest`, `jest.fn<Return, Args>()`, has other type arguments and is rejected: import `jest` from `@jest/globals`.

An exported object of methods is a third spelling of the second form: `export const api = { send: jest.fn<typeof Real.api.send>() } satisfies typeof Real.api`. Rejected: `Partial<…>` or any other wrapping type, an `as` cast, an export with no typing against `Real` (a setter, for instance), `export { a as b }`, `export … from` and `export *`. oxlint rejects an exported constant that is a call, except the typed mock function, and `func-style` rejects an arrow function assigned to an exported constant.

```ts
import type * as Real from '@/features/cart/cartTotal';

const prices = new Map([['apple', 2]]);

export function cartTotal(items: string[]): number {
  return items.reduce((sum, item) => sum + (prices.get(item) ?? 0), 0);
}

cartTotal satisfies typeof Real.cartTotal;
```

```ts
import { jest } from '@jest/globals';
import type * as Real from '@/features/cart/cartTotal';

export const cartTotal = jest.fn<typeof Real.cartTotal>();
```

`satisfies` and the type argument make `tsc` fail when the type of a parameter of the real function changes. They do not catch an added parameter or a wider return type, since a function with fewer parameters or a narrower result is still assignable, nor an export of the source that the double does not have: the rules are syntactic. A hook double (`useX.ts`) exports only the hook, so a test that needs to change what it returns configures the mock function.

A test drives a mock function by importing it from `@test-support/mocks/<path>`, the module instance the factory of `jest.mock` returns, and configuring it with `jest.mocked(cartTotal).mockReturnValue(3)` (`vi.mocked` for vitest). Importing it from `@/…` would be importing the source, which `unit-test-own-source` rejects, and would give the real module.

The runners reset the mocks before each test, each as it is built to:

- **Jest** (react-native): `clearMocks: true` empties the calls and the results and keeps the implementations, so a `jest.fn<typeof Real.x>()` double returns `undefined` until a test configures it, and a value set with `mockReturnValue`, or a `…Once` value nothing consumed, stays for the tests after it. Each test, or the `beforeEach` of its file, configures the doubles it uses. `resetMocks: true` is not used because it also wipes the mocks built with `jest.fn(implementation)` in presets and setup files: `jest-expo/src/preset/setup.js` mocks the async native methods of Expo that way, and the Expo stack does not enable it.
- **Vitest** (vite, next): `mockReset: true` in both projects clears the calls and the values set by a test, and restores the implementation passed to `vi.fn<typeof Real.x>(implementation)`, so the default comes back.

Reset happens before each test, after the modules are imported. A module with an import-time side effect, a store that registers itself when it is imported for instance, keeps a double that owns its state as a function declaration, because a mock function would lose what the import did.

With jest and vitest, doubles are reached only through a string in `jest.mock` or `vi.mock`, so knip sees them as unused: add `test/support/mocks/**/*.{ts,tsx}` to the `entry` of `knip.json`. The templates add it for every runner.

The wiring, with the factory spelled exactly like this (`testing/mocked-source-uses-double`):

| Runner | Wiring |
| --- | --- |
| jest | `jest.mock('@/features/cart/cartTotal', () => require('@test-support/mocks/features/cart/cartTotal'))` |
| vitest | `vi.mock('@/features/cart/cartTotal', () => import('@test-support/mocks/features/cart/cartTotal'))` |
| `node:test` | `import * as double from '#test-support/mocks/features/cart/cartTotal.ts'`, then `mock.module('#src/features/cart/cartTotal.ts', { exports: { ...double } })`, then the unit imported with `await import(...)`: a static import of the unit is evaluated before the mock and gets the real module |

`node:test` needs Node 26 and `--experimental-test-module-mocks` in the test script. The alias `@test-support/` is declared in the tsconfig and in the config of the runner (vitest `alias`, jest `moduleNameMapper`); for `node:test`, `#test-support/*` goes in the `imports` of `package.json`.

A double of an npm package that several tests share lives in `test/support/mocks/node-packages/<package>.ts`, or `node-packages/@scope/name.ts` for a scoped one, and the package must be in the `package.json` next to the checked folder (`orphan-package-mock`). The folder is `node-packages/` because `test/support/mocks/packages/x.ts` is the double of `src/packages/x.ts`. A one-off mock of a package may stay inline in its test. `test/support/mocks/` holds `.ts` and `.tsx` files only (`not-a-double`).

What is no longer written, toward `src/`: an automock (`jest.mock('@/x')`), an inline factory, and a partial double: `importOriginal` (`testing/mocked-source-uses-double`), and `jest.requireActual`, `jest.requireMock`, `jest.createMockFromModule`, `vi.importActual` and `vi.importMock` (`testing/no-partial-mock`) when their argument is a `src/` path or is not a string literal. Toward an npm package, `importOriginal` and these helpers stay allowed (`jest.requireActual('react-native')`, `vi.importActual('lodash')`).

The globs of `testingConfig` (`test/**`, `jest.setup.ts`, `vitest.setup.ts`) resolve relative to the oxlint config file, so that file must sit at the project root:

```ts
import { testingConfig } from '@brutalway/oxlint-config-testing';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [testingConfig] });
```

### Mock the boundary, not the wrapper

For a thin adapter, mock what it wraps and assert on the effect: `expo-haptics`, `react-native-toast-message`, `fetch` or `console`, not the adapter itself. A test that only wants the logger silent mocks `console` and lets the real logger run, so it needs no double of the logger. This is guidance, not a check: the rules above only make a mock of `src/` go through a double, and the cheapest double to maintain is the one you do not write.

### State the environment needs

A module that holds state the environment needs, a backend URL or an auth session, is replaced by a typed mock function that returns it: the test, or the `beforeEach` of its file, sets `jest.mocked(getSession).mockReturnValue(session)`, and under Vitest the reset between tests takes it away. There is no setter to export, since an export that is not typed against the real module is rejected. A test that called the `reset*` or `register*` of the real module configures the mock function instead, and keeps the real module for its own unit test. A module that must keep state across calls, or that acts at import time, stays a function declaration, as above.

### A placeholder and a platform variant in React Native

A placeholder a test renders in place of a real element is `<View testID="name" />`, found with `getByTestId`.

A module that has a platform variant (`vibrate.ts` and `vibrate.web.ts`) is a dependency the test of another unit would otherwise double. When the variant of the web is plain, the test can run on it instead: a second Jest project, selected by the name `*.web.test.tsx`, maps each `@/…` import to its `.web` file first. A project does not inherit the options of the root, so each one lists `preset`, `clearMocks`, `setupFiles` and `moduleNameMapper`:

```json
"jest": {
  "projects": [
    {
      "displayName": "native",
      "preset": "jest-expo",
      "testMatch": ["<rootDir>/test/{unit,integration}/**/*.test.{ts,tsx}"],
      "testPathIgnorePatterns": ["/node_modules/", "\\.web\\.test\\.tsx?$"],
      "clearMocks": true,
      "setupFiles": ["<rootDir>/jest.setup.ts"],
      "moduleNameMapper": {
        "^@/(.*)$": "<rootDir>/src/$1",
        "^@test-support/(.*)$": "<rootDir>/test/support/$1"
      }
    },
    {
      "displayName": "web",
      "preset": "jest-expo",
      "testMatch": ["<rootDir>/test/{unit,integration}/**/*.web.test.{ts,tsx}"],
      "clearMocks": true,
      "setupFiles": ["<rootDir>/jest.setup.ts"],
      "moduleNameMapper": {
        "^@/(.*)\\.(ts|tsx)$": ["<rootDir>/src/$1.web.$2", "<rootDir>/src/$1.$2"],
        "^@test-support/(.*)$": "<rootDir>/test/support/$1"
      }
    }
  ]
}
```

An array in `moduleNameMapper` is tried in order, so `@/shared/features/vibration/vibrate.ts` resolves to `vibrate.web.ts` when it exists and to `vibrate.ts` otherwise, and the unit under test gets the web variant without a `jest.mock`. Only imports that end in `.ts` or `.tsx` match this mapping, as the templates write them. A project whose imports carry no extension maps `"^@/(.*)$": ["<rootDir>/src/$1.web", "<rootDir>/src/$1"]` instead, which Jest resolves through `moduleFileExtensions`; an index import (`@/foo` resolving to `foo/index.web.ts`) is not covered by that mapper. A babel `module-resolver` plugin rewrites `@/` to relative paths before the `moduleNameMapper` of Jest sees them, so it must be disabled when `NODE_ENV` is `test` for the web mapping to apply. The `.json` files and assets that `@/` reaches in the web project resolve through the `paths` of `tsconfig.json`, which jest-expo turns into `moduleNameMapper` entries tried after the project's own, so Jest must run from the project root.

Two variations do not work with React Native Testing Library. The `jest-expo/web` preset renders with react-native-web, whose elements are DOM nodes: `render` fails with `Text strings must be rendered within a <Text> component`. Keeping `jest-expo` with `haste.defaultPlatform: 'web'` breaks React Native itself, which has no web `Platform` (`Cannot read properties of undefined (reading 'OS')`). In the templates, whose imports carry their `.ts` or `.tsx` extension, adding `.web` to `moduleFileExtensions` alone selects nothing, because the list of extensions is never tried; it is the extensionless mapper above that makes Jest try it. The variant is chosen by the mapping above, and what runs is still the native renderer with a web file for the module.

What the checkers say about such a test, verified on a copy of `templates/react-native` with a `Banner` that presses into `vibrate`, and a `Banner.test.tsx` that doubles `vibrate` next to a `Banner.web.test.tsx` that does not:

- check-tree, oxlint, `tsc` and knip accept the `*.web.test.tsx` file and the double of `vibrate.ts`. `Banner.test.tsx` wires the double at `test/support/mocks/shared/features/vibration/vibrate.ts` for `vibrate.ts`; `Banner.web.test.tsx` has none.
- `unit-test-own-source` reads the platform suffix of a test name since dependency-cruiser-config 0.18.1: `Banner.web.test.tsx` is the test of `Banner.tsx`, and it may import `Banner.tsx` and its platform variants. With an earlier version the rule reports that import.
- `integration-bound` bounds a `*.web.test.tsx` in `test/integration/` to the graph that the web Jest project runs: the entry is `Player.web.tsx` when it exists and `Player.tsx` otherwise, and the entry, its imports and the imports of the test are each read as their `.web` variant when there is one. The test may import `@/player/Controls` or `@/player/Controls.web`, and `Controls.native.tsx` or `Player.native.tsx` is reported.

### Order of work

1. Bump the three packages, add `testingConfig`, run `npm run check`.
2. Rename the `*Config.ts` that assemble the app and the runtime files with a `Keys`, `Error` or `Config` suffix.
3. Replace each mocked module with a double, and each test that drives real collaborators with an integration test.
4. `unit-test-own-source`, `value-kinds-are-leaves`, `test-support-no-src-runtime`, `test-imports-src-and-test-only`, the check-tree rules `orphan-mock`, `orphan-package-mock`, `nested-package-mock`, `empty-scope-folder`, `not-a-double` and `integration-bound`, and the oxlint rules `testing/mocked-source-uses-double`, `testing/no-partial-mock` and `testing/double-types-its-source` start at 0 for check-exceptions. Fix them, or record the count under `newRules` if the fix is a refactor of its own, as step 3 of [After bumping a package](#after-bumping-a-package) says. For the oxlint rules of an existing project, run `npx oxlint --type-aware --suppress-all` to write the current errors to `oxlint-suppressions.json`, then write under `newRules` the count check-exceptions prints for each, with the key it prints (`oxlint-suppressions testing/no-partial-mock`), and delete the entries once the pull request is merged into the main branch.

### Projects made with create-brutal

`npx create-brutal@latest update` merges the template changes into the project, as it does for any release, then `npm run check` and `npm test` read what is left. What the test folders change in each template:

- **Every stack.** `test/integration/` and `test/support/mocks/` appear with an example of each, `oxlint.config.ts` extends `testingConfig` and `@brutalway/oxlint-config-testing` joins the devDependencies, and `knip.json` lists `test/support/mocks/**/*.{ts,tsx}` (`.ts` for fastify and package) as an entry. The test scripts and configs pick up `test/integration/` next to `test/unit/`.
- **vite, next and react-native.** The options of i18next move from `createI18n.ts` to a value kind, `src/app/I18nConfig.ts` (`src/I18nConfig.ts` for react-native), that `createI18n` and the setup file of the runner (`vitest.setup.ts`, `jest.setup.ts`) both import. A project with French keeps its `fr` resources in that file after the update, and one without i18next has neither file.
- **fastify.** `src/app/AppConfig.ts` becomes `src/app/appFeatures.ts`, which exports the function `appFeatures()`, and `test/support/memoryTodos.ts` becomes `test/support/fakeTodoServices.ts`. The service tests move to `test/integration/`, and `buildApp.test.ts` replaces `openDatabase` with a double. Without SQLite, the service tests run on the in-memory store and there is no double.
- **package.** The `imports` of `package.json` gain `#test-support/*` with the example, and the test script passes `--experimental-test-module-mocks`.

A project made with the options turned off keeps them off: without unit tests, none of the above is added, and without the example the doubles and integration tests of the todo list are not created. With `--server-state` and the example, the store double, the component test of `TodoStatsContainer` that loaded it and the integration test of the store are not created either, and `--no-component-tests` drops the double, that component test and the `.tsx` integration tests too. Update reports a conflict on any file you changed, such as an `oxlint.config.ts` or a `knip.json` with your own entries: keep your lines and add the new ones by hand.

## oxlint-config-typescript 0.13.0 to 0.15.0 and oxlint-config-testing 0.2.0 to 0.3.1: typed mock doubles

A double may be a typed mock function, and the testing config checks every export of a double, not only its type import. These releases came in steps, so bump both packages to the latest and read each error:

1. **oxlint-config-typescript 0.13.0 and oxlint-config-testing 0.2.0.** `export-placement` accepts `export const x = jest.fn<typeof Real.x>(implementation)` and the `vi.fn` form, with exactly one type argument and one argument. `testing/double-types-its-source` types each export against the export of the same name: a function followed by `x satisfies typeof Real.x`, a typed mock function, or `<value> satisfies typeof Real.x`. It reports a cast, `Partial` or another wrapping type, an untyped export, an export list, a re-export, `export *`, a `jest.fn` or `vi.fn` without a type argument, and a runner that is not a named import (`import { jest } from '@jest/globals'`, `import { vi } from 'vitest'`).
2. **oxlint-config-typescript 0.14.0 and oxlint-config-testing 0.3.0.** The mock function may have no implementation: `jest.fn<typeof Real.x>()`. More than one argument is rejected.
3. **oxlint-config-typescript 0.15.0 and oxlint-config-testing 0.3.1.** The object form of a double, covered by item 4 of [dependency-cruiser-config 0.18.0](#dependency-cruiser-config-0180-and-oxlint-config-typescript-type-imports-count).

Then:

1. A double with a setter, an `as` cast or an export that is not typed against its source fails `testing/double-types-its-source`. Replace the setter with the mock function the test configures, as [Put a double in place](#put-a-double-in-place) and [State the environment needs](#state-the-environment-needs) say, and add the type argument to each `jest.fn`.
2. A project on the global types of `@types/jest` that writes `jest.fn<Return, Args>()` imports `jest` from `@jest/globals` and writes `jest.fn<typeof Real.x>()`.
3. Set the reset of the runner so a value set in one test does not reach the next: `clearMocks: true` for Jest (each test then configures the doubles it uses, since a value stays until another test replaces it), `mockReset: true` for Vitest. The behaviour of each is in [Put a double in place](#put-a-double-in-place).
4. Run `npm run check`. `testing/double-types-its-source` starts at 0 for check-exceptions for the new reports, as step 4 of [Order of work](#order-of-work) says.

In a project made with create-brutal, `npx create-brutal@latest update` brings the templates with a `useTodos` double (vite, next and react-native). The double of `useTodos` is a typed mock function, `vi.fn<typeof Real.useTodos>(implementation)` for vite and next and `jest.fn<typeof Real.useTodos>()` for react-native, and the tests of `TodoStatsContainer` drive it with `vi.mocked` or `jest.mocked`. vite and next set `mockReset: true` in both projects of `vitest.config.ts`, react-native sets `clearMocks: true` in its Jest config, and `AGENTS.md` and `docs/reference/verifications.md` describe the two forms. fastify and package keep the function declaration. Under Vitest a test that relied on a value set by an earlier one breaks and is fixed by configuring the double itself; under Jest the test, or the `beforeEach` of its file, configures the double, because `clearMocks` leaves a value in place until another test replaces it.

## dependency-cruiser-config 0.18.0 and oxlint-config-typescript: type imports count

A type-only import (`import type`, a `type` specifier) now counts for every rule of `@brutalway/dependency-cruiser-config` except `unit-test-own-source` and `test-support-no-src-runtime`: a cross-feature type import, a type-only cycle and a presenter typing against a store are reported like their runtime form. The config sets `tsPreCompilationDeps: true`, so the default parser sees them as swc does. Bump, then:

1. Remove `tsPreCompilationDeps: false` from the `options` of `.dependency-cruiser.cjs`: it overrides the config and hides the type imports from the default parser. Keep `parser: 'swc'` on TypeScript 7.0.
2. A value kind (`xConfig.ts`, `xTypes.ts`, `xKeys.ts`, `xError.ts`) may no longer import a runtime file of `src/`, even as a type (`value-kinds-are-leaves`). A `FastifyTypes.ts` with `import type { createApp } from './createApp'` and `ReturnType<typeof createApp>` breaks: write the type explicitly in the value kind, and annotate the factory's return type with it. A type import of an `xSchemas.ts` stays allowed (`z.infer<typeof XSchema>`), a runtime import of one is the new rule `value-kinds-only-type-schemas`. Types of npm packages and other value kinds stay allowed.
3. `presenters-are-pure` is split. It follows the chain of imports, types included, to an `xStore.ts` or an `xClient.ts` of `src/`. The new `presenters-no-state-libraries` rejects a presenter that imports `zustand` or `@tanstack/react-query` itself. Limit: a presenter that reaches `zustand` or `@tanstack/react-query` through a hook that reaches no `xStore.ts` or `xClient.ts` is no longer reported by either rule.
4. `oxlint-config-typescript`: an exported object whose members are typed mocks (`{ send: jest.fn<typeof Real.api.send>() } satisfies typeof Real.api`, `vi.fn` too) counts as having a function member, so it passes `export-placement`. An object of untyped `jest.fn()` is still rejected.
5. Run `npm run check`. The new rules start at 0 for check-exceptions.

## oxlint-config-* presets: xConfig is now xPreset

Each `@brutalway/oxlint-config-*` entry is renamed from `xConfig` to `xPreset`, with no alias: `typescriptConfig` is `typescriptPreset`, `nodeConfig` is `nodePreset`, and so on for `nodeTest`, `react`, `reactVite`, `reactNative`, `next`, `fastify`, `i18next`, `reactHookForm`, `shadcn`, `tailwind`, `tanstackQuery`, `testing`, `vitest` and `zustand`; `@brutalway/oxlint-config-next/no-server-functions` exports `noServerFunctionsPreset`. The releases are typescript 0.18.0, node 0.5.1, node-test 0.2.0, react 0.8.1, react-vite 0.8.1, react-native 0.6.1, next 0.7.1, fastify 0.5.1, i18next 0.5.0, react-hook-form 0.3.0, shadcn 0.3.0, tailwind 0.2.0, tanstack-query 0.3.0, testing 0.4.0, vitest 0.3.0 and zustand 0.5.1. Bump the ones you use together, rename the imports and the `extends` of `oxlint.config.ts`, then run `npm run check`.

## check-secrets 0.2.0: gitleaks cache

check-secrets keeps gitleaks in the user cache folder, `<cache>/brutalway/check-secrets/<version>`, instead of `node_modules/.cache/check-secrets/`, so `deps` no longer fails when it walks `node_modules`. Nothing to change: the old `node_modules/.cache/check-secrets/` can be deleted.

## Moving off alint

`@brutalway/alint-config` and `@asamarts/alint` are gone: [`check-repo`](../../packages/tools/check-repo) checks the pinned versions and the allowed subfolders, [`check-doc-links`](../../packages/tools/check-doc-links) the links, anchors and cited paths of the docs, and check-tree the content of kind folders (`kind-folder-content`). In a project made with `npm create brutal@latest`, `npx create-brutal@latest update` brings the new configuration, and an existing `.alint-baseline.json` still has to be replaced with steps 3 and 4. For any other project:

1. Install `@brutalway/check-repo` and a `@brutalway/check-doc-links` that has `docLinks.pathPrefixes` (0.3.0 or later), and set `"repo": "check-repo"` in the scripts.
2. Move the `prefixes` of the `doc-paths-resolve` rule into `docLinks.pathPrefixes` in `package.json`, and the rules that allowed the shadcn subfolders into `check-repo.allowedSubfolders` (`{ "third-party": ["shadcn"] }`). A published library sets `check-repo.dependencyTypes` to `["devDependencies"]`.
3. Regenerate the exceptions with `npx check-repo --write-known-violations`, `npx check-doc-links --write-known-violations` and `npx check-tree src --write-known-violations`, which writes `.check-repo-known-violations.json`, `.check-doc-links-known-violations.json` and `.check-tree-known-violations.json`. Check in the diff that nothing grew more than the alint baseline held. Permanent exceptions go under `check-repo.ignore`, `docLinks.ignore` and `docLinks.ignoreTargets`: check-exceptions counts them.

   The keys `check-repo <rule>`, `check-doc-links <rule>` and `check-tree kind-folder-content` are absent from the main branch, so check-exceptions fails on the migration branch until you write the counts it prints under `check-exceptions.newRules` in `package.json`:

   ```json
   "check-exceptions": { "newRules": { "check-repo exact-version": 3, "check-doc-links broken-link": 2 } }
   ```
4. Delete `.alint.yml` and `.alint-baseline.json`, and any `alint ...` entry of `check-exceptions.newRules`.
5. Remove `@asamarts/alint` and `@brutalway/alint-config` from the dependencies, and the `@asamarts/alint` entry of `allowScripts`.
6. Run `npm run check`.

## Indent with tabs: prettier-config 0.4.0 and oxlint-config-typescript 0.16.0

`@brutalway/prettier-config` 0.4.0 indents with tabs and counts a tab as 2 columns. `@brutalway/oxlint-config-typescript` 0.16.0 counts a tab as 2 columns in `line-width/max-len`. The reasons are in [Tabs](../concepts/tabs.md). To move an existing project:

1. Bump `@brutalway/prettier-config` to 0.4.0 and `@brutalway/oxlint-config-typescript` to 0.16.0, and run `npm install`. The oxlint configs that accept 0.16.0 as a peer start at react 0.7.7, react-vite 0.7.7, next 0.6.7, react-native 0.4.7, node 0.4.6, fastify 0.4.7 and zustand 0.4.9: an older one makes `npm install` fail with `ERESOLVE`. A project whose Prettier uses another tab width passes it to `typescriptConfig('brutal', { tabWidth })` as well.
2. Add the [`.editorconfig`](../../.editorconfig) of the repository to the root of the project: tabs of 2 columns, and spaces for `md`, `yml` and `yaml`.
3. Run Prettier with `--write` on every folder of the project, not only the one its `format` script covers: in a project split into `web/`, `core/` and `cli/`, each folder is reformatted.
4. Commit the bump, the `.editorconfig` and the reformat together. The pre-commit hook runs the check, and the check fails between the bump and the reformat, so they cannot land in two commits without `--no-verify`. The bump adds only a few lines to this commit.
5. Once the commit is on the default branch, write its full hash in `.git-blame-ignore-revs`, one hash per line, and commit the file. A squash or rebase merge gives the commit a new hash, so take the hash after the merge, or merge with a merge commit.
6. Run `git config blame.ignoreRevsFile .git-blame-ignore-revs` in each clone. GitHub reads the file on its own.
7. Run `npm run check`. A string that held indentation of the old width, such as a fixture with column numbers, or a line that Prettier now wraps differently, shows up here.

A project made with create-brutal after this release starts with the `.editorconfig` and the new pins.

## Take the changes of a template

This section is for a project made with `npm create brutal@latest`. A project that installed the packages by hand only has the bumps above.

A project made with `npm create brutal@latest` does not follow its template on its own: once created, the code is yours. create-brutal records the version that made the project and the answers given in `.brutalway.json`, and merges what changed since then:

```sh
npx create-brutal@latest update
```

It refuses to run on a working tree with changes. It generates the project as the recorded version made it and as the current version makes it, with the same answers, and merges the difference into your working tree with git, the way `git cherry-pick` does. What you changed and the template did not stays as it is, and a file the template renamed keeps your edits. Where both sides changed the same lines, the file holds conflict markers to resolve. A file you deleted and the template changed shows up as `deleted by us` in `git status`: keep it deleted with `git rm` or take it back with `git add`.

`package.json` is merged key by key: a script or a dependency the template changed and you did not takes the template's value, and when both sides changed the same key the command keeps yours and names it. The lockfile is left alone: run `npm install` afterwards. Then run `npm run check`, fix what the new checks report, and commit.

From create-brutal 0.17.0, the `check` script of a template is `brutal-check`, which runs one script per check. If you had added your own checks to the old `check` line, `update` keeps your line and names it: set it to `brutal-check` followed by your checks, such as `"check": "brutal-check && npm run lint:sql"`. A release that adds a check then adds a script and bumps `@brutalway/check`, which merge without a conflict.

- `--to <version>` targets another version than the one running the command.
- `--set <option>=<value>` changes an answer during the update, to turn an option on or off later: `--set e2e=false`.
- `npx create-brutal@latest check` exits with 1 when the current version would change the project, for a scheduled CI job.

The `brutal-skills` Claude Code plugin has a skill that runs the update, resolves the conflicts with you and brings `npm run check` back to where it was. Install it with `/plugin install brutal-skills --marketplace Elnop/brutalway`, then run `/brutal-skills:brutalway-update`.

### A project made before .brutalway.json

create-brutal writes `.brutalway.json` since 0.16.0. For an older project, give the version and the stack that made it, and the options that differ from the defaults of that version:

```sh
npx create-brutal@latest update --from 0.14.0 --stack fastify --set swagger=false
```

To find the version, take the date of the first commit (`git log --reverse --format=%ad | head -1`) and the last `create-brutal` release before it on the [releases page](https://github.com/Elnop/brutalway/releases). The command regenerates that version first and prints how many of its files are unchanged in the project. It refuses when fewer than half of them exist, which means the version, the stack or the options are wrong.

## For maintainers

A changeset that adds a rule, makes a rule stricter or changes a default says so in its first sentence, and says what a project does about it: fix the code, run a command, or add an entry under `newRules`. The release notes are built from these texts, so they are the only place a project learns about the change. [CONTRIBUTING.md](../../CONTRIBUTING.md#release) has the rest of the release process.

## React Native 0.87: oxlint-config-react-native 0.5.0

`@brutalway/oxlint-config-react-native` 0.5.0 declares `react-native` `>=0.87.0` as a peer dependency: brutalway follows the current React Native and Expo SDK 58. It also reports `.toSorted(` and `Array.fromAsync(`, which Hermes lacks (measured on React Native 0.88.2, Hermes 260318099.0.5): an app that calls them crashes at startup while Jest, on Node, passes. `unicorn/no-array-sort` is off, since it pushed `sort` toward `toSorted`.

1. A project on React Native 0.86 or earlier, or on Expo SDK 57 or earlier, upgrades to React Native 0.87 or later (Expo SDK 58 or later) first: `npm install` reports `ERESOLVE` otherwise.
2. Bump `@brutalway/oxlint-config-react-native` to 0.5.0 and run `npm install`, then `npm run check`.
3. Replace each `.toSorted(compare)` the check reports by `[...items].sort(compare)`, and each `Array.fromAsync(source)` by a `for await...of` loop that collects the items.
