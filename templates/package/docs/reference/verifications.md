# Verifications

Everything below runs locally, in the pre-commit hook and in CI. `npm run check` runs it with `brutal-check` (`@brutalway/check`), which starts every check at the same time, prints each one as it ends with the output of a failed one, then names the checks that failed and those it skipped because their script is missing. Each check is a script of `package.json`, in this order: `format:check`, `typecheck`, `lint`, `styles`, `deps`, `tree`, `duplicates`, `docs`, `messages`, `repo`, `unused`, `secrets`, `exceptions`, so `npm run tree` runs one alone, and `npx brutal-check --serial` runs them one after the other on a machine short on memory.

## TypeScript

`tsconfig.json` extends `@brutalway/tsconfig/node.json`: `strict` plus `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature` and `exactOptionalPropertyTypes`, with ES2024 as target and `erasableSyntaxOnly`, so Node can run every file of `src/` without a build. tsdown builds `dist/` and its `.d.ts` files from the same sources.

## Lint

`oxlint.config.ts` extends `typescriptConfig()` from `@brutalway/oxlint-config-typescript` (the TypeScript base and the size limits of the rigor level), `@brutalway/oxlint-config-node`, `@brutalway/oxlint-config-node-test` and `@brutalway/oxlint-config-testing`. Each package README details its rules. The main ones:

- no comments (a `@ts-expect-error` says why, `@ts-ignore` and `@ts-nocheck` are refused), no `eval` or `new Function`, no relative imports (use `#src/`, and `#test-support/` in `test/support/`), no `index.ts`, no `export *`
- a file with a single export is named after it, an exported type lives in an `XTypes.ts`, an exported constant in an `XConfig.ts`
- no `export default`, except in the files a tool loads by their default export (`*.config.ts`, `plugin.ts`, `xPlugin.ts`, `.d.ts`): each module is imported under the name it exports
- `console` only for `console.error`, except in a `logger.ts` or `xLogger.ts`: a command writes to `process.stdout` and `process.stderr`
- `fetch` is called only in an `xClient.ts` file (or a test)
- one way to write each thing: function declarations, `type` over `interface`, `for...of` over `forEach`
- a function holds 25 lines at most, blank lines not counted, with blocks and callbacks nested 3 levels deep at most. Tests have no length limit
- a function takes 4 parameters at most, and declares 5 local variables at most, each name of a destructuring counted. Tests have no variable limit
- a file declares 5 top-level functions at most, exported or not: the helpers move into files of their own
- a line holds 100 columns at most, import and re-export lines (side-effect imports included) excepted: a text too long moves out of the code, into a `.json` file for messages or a `.md` file for prose
- in tests, `describe` and `it` from `node:test` (never `test`), and `node:assert/strict`

## Dependencies

dependency-cruiser extends `@brutalway/dependency-cruiser-config/library`:

- a file at the root of `src/` is an entry point, and nothing but a test imports it
- there is no `app` folder under `src/`: the entry points compose the features
- the `shared/` folder of `src/` imports no feature, a shared feature never imports another shared feature
- the `shared/` of a domain is private: only its members, its shared features and its nested domains import it, so an entry point never imports it, and its shared features import no member
- a member of a domain never imports another member, a feature or a member of another domain
- a feature never imports another feature
- inside a feature or a shared feature, at every nesting level, a sub-feature (`features/<y>/`) imports neither its siblings nor the root of its parent, and a shared feature of its `shared/` (`shared/features/<y>/`) imports neither another shared feature, nor a sub-feature, nor the root of its parent. They nest at most ten levels deep
- no cycles, no import of `test/`, no devDependency in the code of `src/` unless it is also a peerDependency
- a unit test imports from `src/` at runtime its own source and value kinds (`xConfig.ts`, `xTypes.ts`, `xKeys.ts`, `xError.ts`, which are leaves: they import only types, other value kinds and `.json`), nothing else, and follows the layer rules of its source. An integration test (`test/integration/`) mirrors one source file and may also import the files that file imports directly. A double of a `src/` module is a file of `test/support/mocks/` at the path of its source, typed with `import type * as Real`, and `orphan-mock` rejects one whose source is gone. `test/support/` imports from `src/` only types, value kinds and `.json`. `mock.module` toward `src/` takes the double, never an automock, an inline factory or a partial double: `testing/mocked-source-uses-double` of `@brutalway/oxlint-config-testing` enforces that form

`.dependency-cruiser.cjs` resolves packages through their `exports` field, so an import of a path a package does not export fails.

`npm run deps` cruises `src/` and, when it exists, `test/`: the script names it as the glob `"@(test)"`, which depcruise accepts without a match, so a project that adds `test/` later is checked without editing the script.

## Tree

`check-tree` (`@brutalway/check-tree`) rejects empty folders and kind folders holding a single file. It also rejects a folder the layout does not name: `src/` holds `features/`, `domains/` and `shared/` next to the entry points, the `shared/` folder of `src/` holds `features/` and `domains/`, a domain holds `features/` and `shared/`, and a feature or a shared feature holds kind folders, `features/` and `shared/`. It also rejects a file of a shared feature that a single feature or a single domain uses, which moves into that consumer. One file of a kind stays at the root of its folder, two or more go in the kind's folder: `types/`, `configs/`, `clients/` or `lib/`, among others. `"rootEntries": true`, in the `"check-tree"` key of `package.json`, leaves the files at the root of `src/` where they are, whatever their kind, since each one is an entry point.

## Duplicates

jscpd (`.jscpd.json`) fails on any block of 8 lines or 120 tokens that appears twice in `src/`: the threshold is 0. Move the shared part into a function the two places call.

## Docs

`check-doc-length` (`@brutalway/check-doc-length`) fails when a Markdown file of the project is longer than 300 lines. `npx check-doc-length split <file>` shows how a file would be cut into a folder of the same name along its `##` headings, and `--write` does it, rewriting the links that point into it.

`check-doc-sources` (`@brutalway/check-doc-sources`) prints a warning, without failing, when a file you changed is cited by a Markdown file that did not change: a path in backticks, or the target of a relative link. Read the doc again and update it if what it says about the file no longer holds. It compares with the last commit, so the pre-commit hook shows it, and leaves `package.json` and the lockfile out.

`check-doc-links` (`@brutalway/check-doc-links`) requests every `http` and `https` link of the Markdown files and fails on one that is gone: a `404`, a `410` or a domain that does not exist. Other errors, like the `403` many sites send to robots, only print a warning. A link that answered is not requested again for 24 hours, and when the machine is offline nothing is requested.

## Secrets

`check-secrets` (`@brutalway/check-secrets`) runs [gitleaks](https://github.com/gitleaks/gitleaks) on the files git would commit, so a file `.gitignore` leaves out, like `.env`, is not read. The first run downloads gitleaks 8.30.1 from its GitHub release, checks it against a pinned checksum and keeps it in the user cache folder, shared by all your projects, under `brutalway/check-secrets/` (`$XDG_CACHE_HOME` when it is an absolute path, otherwise `~/.cache` on Linux, `~/Library/Caches` on macOS, `%LOCALAPPDATA%` on Windows), out of `node_modules`. A key, a token or a password in the code fails the check: remove it and revoke it. If it is public by design, add the fingerprint the message prints to `.gitleaksignore`.

## Exceptions

`check-exceptions` (`@brutalway/check-exceptions`) counts the ways around a check: `oxlint-disable` and `@ts-expect-error` comments, `jscpd:ignore-start` blocks, the entries of `oxlint-suppressions.json`, `.check-tree-known-violations.json`, `.check-repo-known-violations.json`, `.check-doc-links-known-violations.json` and `.gitleaksignore`, the ignore lists of `knip.json` and `.jscpd.json`. It counts them per rule and fails when a count is higher than at the fork point with the main branch, so these lists only shrink and moving code around is not growth. With no main branch to compare with, it checks nothing. CI clones the whole history (`fetch-depth: 0`) so that it finds the fork point.

## Repository

check-repo checks that every devDependency is pinned to an exact version (`check-repo.dependencyTypes`), while `dependencies` and `peerDependencies` keep their ranges. check-doc-links checks that the relative links and anchors of every Markdown file are valid and that every path in backticks starting with one of `docLinks.pathPrefixes` exists. check-tree checks that kind folders only hold their kind. knip rejects unused exports, files and dependencies, and reads the entry points from `package.json`. `npm run check` runs knip a second time with `--production`, on the code of `src/` alone: a file or an export of `src/` that only a test uses is reported, since no entry point reaches it. Delete it, test it through the code that uses it, or move a test helper to `test/support/`.

## Tests

| Kind | What it tests | Example |
|---|---|---|
| Feature | one function, the file it writes replaced by a double | `test/unit/domains/todos/features/add-todo/addTodo.test.ts` |
| Feature, integrated | one function on a JSON file in a temporary folder | `test/integration/domains/todos/features/add-todo/addTodo.test.ts` |
| Shared feature of a domain | reading and writing the file, refusal of a file that is not a list of todos | `test/unit/domains/todos/shared/features/todos/todosFile.test.ts` |
| Bin | `node src/todo.ts` in a temporary folder: exact output, exit code | `test/unit/todo.test.ts` |
| Export | the names the export offers, called together on one file | `test/unit/todos.test.ts` |

A test sits in `test/unit/` or `test/integration/` at the path of its source, and check-tree keeps it there (`integration-bound` also checks that an integration test imports at runtime only that entry and the files it imports directly): `npx check-tree src --fix` moves the tests whose source moved. A unit test imports from `src/` that source alone, plus value kinds. A test that needs the real collaborators of its source goes in `test/integration/`.

A helper that tests share (a fixture, a seeding function, a fake) goes in `test/support/`, never in `src/`, and the tests import it through `#test-support/`. dependency-cruiser rejects an import of `test/` from production code.

A double replaces a module of `src/` that the source under test imports: `test/support/mocks/domains/todos/shared/features/todos/todosFile.ts` is the double of `src/domains/todos/shared/features/todos/todosFile.ts`. It is made of function declarations with private state and `x satisfies typeof Real.x`, since oxlint rejects an exported constant that is a call such as `mock.fn()`, and a changed signature breaks `tsc`. The test wires it with `mock.module('#src/<path>.ts', { exports: { ...double } })` and imports the unit under test afterwards with `await import()`, because a static import is not mocked; `npm test` passes `--experimental-test-module-mocks` for that. A thin adapter gets no double: mock what it wraps (`fetch`, `console`, or another npm module) and assert on the effect, not on the adapter. knip reads `test/support/mocks/` as entries.

Before keeping a test, break the code it protects and watch it fail.
