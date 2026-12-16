# @brutalway/oxlint-config-typescript

Oxlint config for TypeScript projects. The other `@brutalway/oxlint-config-*` packages build on it: list `typescriptConfig()` first in `extends`, before them.

## Install

```sh
npm install --save-dev oxlint @brutalway/oxlint-config-typescript
```

```ts
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptConfig()],
});
```

Put it first in `extends`, before the configs of a framework: the last config wins, and the framework configs no longer include it.

Two plugins it loads (`eslint-plugin-check-file`, `eslint-plugin-no-comments`) depend on ESLint 10.14, which pulls `minimatch` 10 (GHSA-g3hv-75wg-m249). npm only reads `overrides` from the root `package.json`, so add this to yours:

```json
"overrides": {
  "eslint-plugin-no-comments": { "minimatch": "^11.0.1" }
}
```

## Usage

### Choose a rigor level

`typescriptConfig(level, options)` takes `'permissive'`, `'rigorous'` or `'brutal'`, and `typescriptConfig()` is `'brutal'`; `options` is `{ tabWidth }`, described below. Every level keeps the bug and abuse rules and the conventions below that do not measure a size; the levels differ by the size limits:

| | `permissive` | `rigorous` | `brutal` |
|---|---|---|---|
| Lines per function | no limit | 50 | 25 |
| Lines per file | no limit | 300 | no limit |
| Functions per file | no limit | no limit | 5 |
| Variables per function | no limit | no limit | 5 |
| Nesting depth | no limit | 4 | 3 |
| Nested callbacks | no limit | 3 | 3 |
| Cognitive complexity | no limit | 15 | 15 |
| Parameters per function | no limit | 4 | 4 |
| Line width | no limit | 120 | 100 |

```ts
export default defineConfig({
  extends: [typescriptConfig('rigorous'), reactViteConfig],
});
```

The levels nest: what `permissive` reports, `rigorous` reports too, and what `rigorous` reports, `brutal` reports too, except for the size of a file: `brutal` limits a file by its number of functions (5), not by its lines, so a long table of constants is allowed. A level never turns a rule off for a single file; the test files are exempt from the function, variable and file limits at every level.

The line width counts a tab as 2 columns, the `tabWidth` of `@brutalway/prettier-config`. A project that indents with tabs of another width passes it as an option, and keeps the import exemption below:

```ts
export default defineConfig({
  extends: [typescriptConfig('brutal', { tabWidth: 4 })],
});
```

`tabWidth` is a positive whole number, `typescriptConfig` throws on anything else, and it must match the `tabWidth` of Prettier, or a line is measured differently by the two tools.

From `rigorous` on, the line width has one exception: a line that is only an `import … from`, a side-effect `import '…'` or an `export … from` declaration, including the closing `} from '…';` of a wrapped one, and the lines of a module mock that only hold module paths: `jest.mock('<path>', () => require('<path>'))` or `vi.mock('<path>', () => import('<path>'))` on one line, and the lines Prettier cuts it into (`'<path>',`, `require('<path>'),`, `import('<path>'),`, `await import('<path>'),`). The path argument line is exempt only when it looks like a module path (an alias `@/`, `@scope/`, `#`, `~`, a relative `./` or `../`, with at least one `/`, or a package subpath of two levels at least such as `pkg/a/b`, and no `:` or space), so a long URL or token alone on a line stays checked, but a long module path alone on a line is exempt anywhere. A mock factory with other code on its line, such as `({ ...jest.requireActual('<path>'), flag: true })`, is checked like the rest; once Prettier wraps it, the `'<path>',` line it produces is exempt like any module-path line, and the other lines are short. The layout's paths (domains, sub-features, kind folders) make import paths long, and Prettier cannot wrap a one-specifier import. A string, a template literal, a URL, a regular expression and any other code count like the rest. A long text cannot be cut to fit, so these are reported too:

- a string cut with a backslash (`no-multi-str`), and a template literal that ends a line with a backslash
- two literals joined with `+`, on one line (`no-useless-concat`) or over several (a `no-restricted-syntax` selector, since `no-useless-concat` allows the multiline case)
- `+` between a string and a value (`prefer-template`)
- an array of string literals joined, such as `['a b', 'c d'].join(' ')` (a `no-restricted-syntax` selector): an array with a value in it is allowed

A text that does not fit is shortened, or moves out of the code, into a `.json` file for messages or a `.md` file for prose.

`lineWidthConfig` and the `line-width` export are gone: the width belongs to the level.

### Run the type-aware rules

The `typescript/no-floating-promises` family of rules needs `oxlint --type-aware` and the `oxlint-tsgolint` package. The rules marked "needs `--type-aware`" below only run with it.

### Allow `console` in a CLI

`console` is limited to `console.error`, except in `logger.ts` and `xLogger.ts`, where a project writes the one logger the rest of its code goes through. A CLI turns `no-console` off in an override.

### Keep a narrowing inside a declared function

A declared function is hoisted, so TypeScript drops the narrowing of a captured variable inside it. Move the null check into a helper that returns the narrowed value.

## Rules

It turns on the `correctness` and `suspicious` categories, a set of `typescript/` and `import/` rules, and these conventions:

- no comments, except tool directives (`oxlint-`, `eslint-`, `@ts-expect-error`, triple-slash references, shebang)
- no `index.ts` and no barrel file
- no `types.ts`: name it `xTypes.ts`
- nothing in a shared feature, at any depth, that belongs to a feature: no orchestrator component (`XContainer.tsx`, `XLayout.tsx`, `XPage.tsx`) and no `xRoutes.ts`
- no `xConfig.tsx`: a config is plain data in `xConfig.ts`, and its JSX goes in a component. `xContent.tsx` stays allowed for content written in JSX.
- file names in camelCase or PascalCase
- a file with a single export is named after it ([@brutalway/eslint-plugin-file-named-after-export](https://www.npmjs.com/package/@brutalway/eslint-plugin-file-named-after-export))
- no `export default` (`import/no-default-export`), so a module is imported under the name it exports and never renamed at the import. The files a tool loads by their default export are exempt: `*.config.ts` and `*.config.mts` (Vite, Vitest, Playwright, tsdown, Oxlint, i18next), `plugin.ts` and `xPlugin.ts` (Oxlint `jsPlugins`, ESLint plugins), `.d.ts` files, which describe a module, and `fixtures/`. `React.lazy` reads a default export too: map the named export in the import, `lazy(() => import('#src/x/SettingsPage.tsx').then((module) => ({ default: module.SettingsPage })))`
- named functions are declarations (`function area() {}`), arrow functions stay for callbacks
- an `if` without braces fits on one line (`curly` set to `multi-line`)
- object shapes use `type`, `interface` is only accepted to augment a global such as `Window` inside `declare global`, or a package such as `fastify` inside `declare module 'fastify'`
- a `switch` over a union covers every case (`typescript/switch-exhaustiveness-check`, needs `--type-aware`)
- exported types live in `xTypes.ts` files, exported constants in `xConfig.ts` files. An `xTypes.ts` only exports types, an `xConfig.ts` (or `xContent.ts`) only exports constants, or one config factory named `xConfig`. Exported functions, classes, and objects that hold a function at any depth (`{ notes: { all: () => ['notes'] } }`, with or without `as const` or `satisfies`) can live anywhere, and so can `export const x = defineX(...)`. A typed mock function (`export const sendMock = vi.fn<typeof send>(() => 1)`, or `jest.fn<typeof send>()`, with one type argument and zero or one argument) is not a config value either, and an object of such mocks (`export const api = { send: jest.fn<typeof Real.api.send>() } satisfies typeof Real.api`) counts as an object that holds a function: a test double lives in `test/support/mocks/`, under the path of the source it replaces. An `xSchemas.ts` only exports Zod schemas, which are constants too: it is exempt from that rule and from the file-name rule, and the types inferred from it go in an `xTypes.ts`. A type that describes a class goes in `XTypes.ts` as an object `type` that the class `implements`: the types file never imports the class.
- one way to write each thing: function members of a type as properties (`area: () => number`), no `public` keyword (write `private` and `protected`, leave public implicit), `for...of` instead of `forEach`, `replaceAll` for a global regex, `Number.parseFloat` and `Number.NaN` instead of the globals, `import type { X }` instead of `import { type X }`
- regexes carry the `u` flag, ternaries are not nested, `!!x` and `+x` are written as explicit comparisons or calls, parameters are not reassigned
- `console` only for `console.error`
- no `@ts-ignore` and no `@ts-nocheck`, and a `@ts-expect-error` says why (`// @ts-expect-error: the types of hls.js omit isSupported`): an error silenced without a reason stays silenced after the code changes (`typescript/ban-ts-comment`)
- no code in a string: `eval`, `new Function('...')`, and `setTimeout('...')` or `setInterval('...')`, which take a function instead (`no-eval`, `no-new-func`, `typescript/no-implied-eval`, the last one needs `--type-aware`)
- `===` instead of `==`, whose coercion is obscure (`0 == false` is `true`, `0 == null` is `false`) (`eqeqeq`), and `const` or `let` instead of `var`, with `const` for a variable that is never reassigned (`no-var`, `prefer-const`)
- no assignment inside a condition unless it is wrapped in parentheses (`no-cond-assign`), no chained assignment such as `a = b = c`, which creates an implicit global in sloppy mode (`no-multi-assign`), and no `case` that falls through to the next one without a `break` (`no-fallthrough`)
- only an `Error` is thrown, since a string or a number keeps no trace of where it was built (`no-throw-literal`)
- no `for...in`, which walks the prototype chain and gives array indices as strings: loop with `for...of` over `Object.keys`, `Object.values` or `Object.entries` (`banned-syntax/no-restricted-syntax`, a rule of this package)
- no TypeScript `namespace` that emits code: a module organises code (`typescript/no-namespace`), while a type-only declaration such as `declare global { namespace NodeJS { interface ProcessEnv { ... } } }`, which types the environment variables, passes. `with` is rejected too (`no-with`)
- class members never reassigned are `readonly`, deprecated APIs are reported, and a `void` expression is only accepted as the body of an arrow (`() => save()`). These three need `--type-aware`.
- from the `rigorous` level, a function whose cognitive complexity is above 15 is reported, with Sonar's own rule: `sonarjs/cognitive-complexity`, the S3776 rule of `eslint-plugin-sonarjs`
- at the `brutal` level, a function holds 25 lines at most, blank lines and comments not counted (`max-lines-per-function`), and blocks and callbacks nest 3 levels deep at most (`max-depth`, `max-nested-callbacks`). The limits come from the Norminette of 42, which caps a function at 25 lines. Tests have no length limit, since a `describe` block holds all of its cases
- from the `rigorous` level, a function takes 4 parameters at most (`max-params`) and, at the `brutal` level, declares 5 local variables at most (`function-size/max-variables`, a rule of this package). Each name bound by a destructuring counts, a nested function is counted on its own, and tests are exempt. Both limits come from the Norminette
- at the `brutal` level, a file declares 5 top-level functions at most (`function-size/max-functions`): function declarations and functions assigned to a top-level `const`, exported or not. A function nested in another one, a callback and an object method do not count. The limit comes from the Norminette, which caps a `.c` file at 5 functions

Tests (`*.test.ts`, `*.spec.ts`, `test/e2e/`) skip the naming and placement rules and the limits of function length, variables and file length.

## Why

The whole file-name blocklist for `shared/` lives in this config, so a preset that extends several configs cannot lose part of it.

The whole `eslint-plugin-sonarjs` plugin does not load under Oxlint with TypeScript 7 (its `ts-api-utils` finds the project's TypeScript, which has no JavaScript API), so `src/cognitiveComplexityPlugin.ts` loads the file of `sonarjs/cognitive-complexity` alone. `eslint-plugin-sonarjs` is pinned to an exact version, since the path is internal to it, and a fixture test fails if it moves.
