# Common rules

The rules every template shares, the tool that enforces each one and the message it prints. The rules that belong to one stack are in that template's `docs/reference/verifications.md`: [template-vite](../../templates/vite/docs/reference/verifications.md), [template-next](../../templates/next/docs/reference/verifications.md), [template-react-native](../../templates/react-native/docs/reference/verifications.md), [template-fastify](../../templates/fastify/docs/reference/verifications.md), [template-package](../../templates/package/docs/reference/verifications.md).

The words feature, sub-feature, domain, member, shared feature, kind folder and consumer are defined in the [glossary](glossary.md).

All of them run in `npm run check`, in the pre-commit hook and in CI. The messages below come from a project created with `npm create brutal@latest`.

template-react-native has no CSS, so stylelint does not run there. The colors, sizes and fonts come from the theme object of `src/shared/features/theme/ThemeConfig.ts`, and [`@brutalway/oxlint-config-react-native`](../../packages/configs/oxlint-config-react-native) rejects a literal in a `StyleSheet.create` and a style object written in JSX. The template extends it.

## Layers

`src/` has four layers: `app`, `features`, `shared` and `domains`. A layer imports only the layers below it, and `app` imports features and members of domains only: what it needs, like a page frame or the server setup, is a feature. Two features never import each other. `src/shared/features/` holds one folder per shared feature, named after its concept, and two shared features never import each other.

A domain groups features, its members, around a private `shared/`: `src/domains/user/features/auth/`, `src/domains/user/shared/features/session/`. A member is a feature for every rule: it never imports another member, a feature or a member of another domain, and `src/app/` imports it directly. The `shared/` of a domain is visible from inside the domain only, members and nested domains included, and its shared features import no member and no other domain. A domain holds no code of its own, so what a domain needs on its own is a feature.

The `shared/` of a feature, of a sub-feature, of a member or of a shared feature is private to it: `feature-shared-private` rejects an import in `src/`, `test/unit/` or `test/integration/` from outside that feature or shared feature, its sub-features and its test mirror excepted, so `src/app/` and another feature never import `src/features/f/shared/features/s/`, and a parent imports its sub-feature itself, never `features/s/shared/`. `test/support/` and `test/e2e/` are not checked. Below the first level its name ends with `-level-N`.

What a test of `test/` may import from `src/` has a named status. A unit test imports its own source at runtime (a test named with a platform suffix, such as `Banner.web.test.tsx`, also imports the base file `Banner.tsx` and the other variants), plus types (`import type`) and value kinds, and its own `.json` (`unit-test-own-source`). A value kind is a file named `xConfig.ts`, `xTypes.ts`, `xKeys.ts` or `xError.ts` (a hook such as `useXKeys.ts` is not one), and it imports from `src/` only other value kinds, `.json` and `.md` files, a type of a runtime file included (`value-kinds-are-leaves`): a type import of an `xSchemas.ts` and a type from an npm package stay allowed. A file of `test/support/`, doubles included, or a runner setup file (`jest.setup.ts`, `vitest.setup.ts`) imports from `src/` only types, value kinds, `.json` and `.md` files (`test-support-no-src-runtime`): a double goes in `test/support/mocks/`, typed with `import type * as Real`. A builder of `test/support/builders/` is the one exception: it may import the runtime of `src/` to build the inputs of a test from real pure code, such as a graph structure built with `buildStructure`, and it still imports local files only from `src/` and `test/`. A file of `test/` imports local files only from `src/` and `test/` (`test-imports-src-and-test-only`), and `test/integration/` follows the layer rules like `test/unit/`. An integration test (`test/integration/<p>.test.ts`) drives one entry and may import at runtime that entry, the files it imports directly and any `xStore.ts` to seed and read its state (`integration-bound` in check-tree). A test named with a platform suffix, such as `Player.web.test.tsx`, has as entry the variant of that platform (`Player.web.tsx`) when it exists and `Player.tsx` otherwise, and each import counts as the variant of that platform, with the same extension, when there is one: `Controls` and `Controls.web` are both accepted, while the variant of another platform (`Controls.native`) is reported. To fake a thin adapter, mock the boundary it wraps (an npm module such as `expo-haptics`, `fetch`, `console`) rather than the adapter: this is guidance, not a check.

The doubles themselves are read by [`@brutalway/oxlint-config-testing`](../../packages/configs/oxlint-config-testing), which every file of `test/` and the runner setup files answer to (`testing/mocked-source-uses-double`, `testing/no-partial-mock`, `testing/double-types-its-source`): a mock of a `src/` module (`vi.mock`, `vi.doMock`, `jest.mock`, `jest.doMock`, `jest.setMock`, `jest.unstable_mockModule`, `mock.module`, whether the object is renamed, imported, global or a `t.mock`; a mock object passed, stored or exported, a mock method reached through `.call`, a sequence or a variable, a computed key, the `mock` of a `node:test` context passed on, and a runner or a non-literal module loaded by `require` or `import()` are rejected as unrecognized spellings, and a mock object that reaches a function only through its parameter is read where it is passed) returns the double of `test/support/mocks/<same path>` and nothing else, a partial double is rejected (`importOriginal` toward `src/`, and `jest.requireActual`, `requireMock`, `createMockFromModule`, `vi.importActual`, `importMock` with a `src/` path or a non-literal argument; an npm package as argument is allowed), and a double starts from `import type * as Real` of its own source and types every export against the export of the same name: a function declaration followed by `x satisfies typeof Real.x`, or a typed mock function (`jest.fn<typeof Real.x>()`, `vi.fn<typeof Real.x>(implementation)`, one type argument, at most one argument, `jest` and `vi` imported from `@jest/globals` and `vitest`), or a value or an object `satisfies typeof Real.x` (an object of such functions), and `export default` against `Real.default`. A test drives a mock function through `jest.mocked(x)` or `vi.mocked(x)` imported from `@test-support/mocks/<path>`, and the runner prepares the mocks before each test (`clearMocks` for Jest, which keeps implementations so each test configures the doubles it uses, `mockReset` for Vitest).

A sub-feature (`features/<y>/` inside a feature or a shared feature) imports neither its siblings nor the root of its parent, and only its parent imports it, never `src/app/` and never another feature: a feature that wants its parts imported from outside becomes a domain. A shared feature of a nested `shared/` (`shared/features/<y>/`) imports neither another shared feature, nor a sub-feature, nor the root of its parent. The same shape holds at every depth: a `shared/` holds `features/` and `domains/`, a `domains/` under `src/shared/` groups shared features, and a feature holds no `domains/`. One limit counts every named level, domain or feature, and `feature-nesting-too-deep` rejects what goes past it.

A shared feature that needs another one is not always a merge. When one concept depends on the other, group them in a shared domain, `src/shared/domains/user/`: `features/session/` and `features/profile/` are its members, imported by the features and never by `src/app/`, and what they share goes in its private `shared/features/identity/`, which they import and nothing outside the domain does. When outside code also needs what the members share, it is a concept of its own: it gets its own shared feature, or goes with the concept that owns it, a type goes to the feature that owns it. A component that mixes the design system and a business concept, a `GenreChip` made of the `theme` shared feature and the genres, splits instead: a generic `TagChip` in `src/shared/features/theme/`, a `src/shared/features/genres/` that imports no other shared feature, and the feature that needs the chip imports both and assembles them. Putting `GenreChip` in a shared domain next to the genres fails `no-cross-shared`, since a member of a shared domain never imports a root shared feature.

A bridge between two features that no shared feature can hold lives in `src/app/`. A root shared feature `listening` that needs the `backend` and `control-error` shared features fails `no-cross-shared`, and a feature importing the other fails `no-cross-feature`. So each side keeps its own model: the `user-profile` feature declares its `ProfileViewModel` type, the `control-delegation` feature exports its result, and a pure function in `src/app/`, `toProfileViewModel(result)`, imports the types of both, adapts one into the other, and the screen passes the view model to the `user-profile` container. `src/app/` may import every feature, and the adapter imports no component, no store and no server code, so it stays pure and testable.

The same grouping applies inside a domain: when a shared feature of the domain depends on another one and several members use it, it moves out of `shared/` into a nested domain `domains/<z>/` of that domain, whose members use it from its private `shared/features/`, which may import the `shared/features/<x>/` of the parent domain.

check-tree rejects a folder these layers do not name, so `src/shared/<x>/` is `not-a-layer` and moves to `src/shared/features/<x>/`, and a file at the root of a domain, of a `features/`, of a `domains/` or of a `shared/`. It also rejects a file of a shared feature that a single feature or a single domain uses, tests not counted, which moves into that consumer: a root shared feature used by one domain only moves into the `shared/features/` of that domain. It rejects a shared feature whose files, tests aside, form two groups that never import each other, which splits in two. A domain without a member is allowed.

The folders of template-vite, as `npm create brutal@latest` writes them. A solid arrow is an import that passes the check, a dotted one an import that fails it.

```mermaid
flowchart TB
  app["src/app/"]
  subgraph features["src/features/"]
    direction LR
    stats["todo-stats/"] -. another feature .-x list["todo-list/"]
  end
  subgraph domains["src/domains/"]
    user["user/features/auth/"] --> userShared["user/shared/features/session/"]
  end
  subgraph shared["src/shared/features/"]
    todos["todos/"]
  end
  app --> features
  app --> domains
  features --> shared
  domains --> shared
```

A sub-feature is imported by its parent only, and a feature that wants `src/app/` to import its parts becomes a domain. One level down, inside `src/domains/todos/features/todo-list/`:

```mermaid
flowchart TB
  list["src/domains/todos/features/todo-list/"]
  editor["features/todo-editor/"]
  subgraph listShared["shared/features/"]
    direction LR
    form["title-form/"] -. another shared feature .-x input["title-input/"]
  end
  list --> editor
  editor --> listShared
  editor -. its parent .-x list
```

Checked by dependency-cruiser, with [`@brutalway/dependency-cruiser-config`](../../packages/configs/dependency-cruiser-config).

```
error no-cross-feature: src/domains/todos/features/todo-stats/useTodoProgress.ts → src/domains/todos/features/todo-list/useTodoList.ts
  A feature never imports another feature, and a member of a domain
  (features/<m>/ in a domain) is a feature: it imports no other member, no
  feature and no member of another domain. Move what they share down to a
  shared feature in src/shared/features/, or into the shared/features/ of
  their domain, named after its concept.
```

The templates run it with `--output-type err-long`, so each error comes with the comment of its rule.

The rules that came with domains are `sub-feature-only-from-parent` (a sub-feature imported from outside its parent), `domain-shared-private` (the `shared/` of a domain imported from outside the domain) and `domain-shared-not-to-features` (a shared feature of a domain importing a member, a feature or another domain). Below the first level, the names of the first two end with `-level-N`, as for `no-cross-sub-feature`; `domain-shared-not-to-features` is a single rule. It covers the private `shared/` of a domain of features. For the private `shared/` of a shared domain under `src/shared/domains/` and for a shared domain nested in a feature's `shared/` (`src/features/f/shared/domains/d/`), `no-cross-sub-shared`, `no-cross-shared` and `no-cross-feature` report the same imports. The [config README](../../packages/configs/dependency-cruiser-config) lists every rule.

## Roles

On the front end, a component is an orchestrator (`XContainer`, `XLayout`, `XPage`), which composes presenters and may read stores through hooks, or a presenter, which only gets props. An orchestrator reaches server data through a hook, never through an `xClient.ts`, and `src/app/` imports the orchestrators of a feature, never its presenters. A presenter reaches no store or `xClient.ts` through any chain of imports, a type import included, imports neither `zustand` nor `@tanstack/react-query`, (a hook that reaches them without an `xStore.ts` or an `xClient.ts` is not followed), renders no orchestrator, and does no formatting, sorting or filtering. No orchestrator lives in a `shared/`.

On the API, a route calls its service, a service calls its queries, and only queries files run SQL.

```mermaid
flowchart LR
  orchestrator["XContainer, XLayout, XPage"] --> hook["useX"] --> store["xStore"]
  orchestrator --> presenter["presenter"]
  presenter -. never .-x store
```

```mermaid
flowchart LR
  route["route"] --> service["service"] --> queries["queries"] --> sql[("SQL")]
```

Checked by dependency-cruiser for the imports and by [`@brutalway/oxlint-config-react`](../../packages/configs/oxlint-config-react) for the components. The API rules are in the `server` config of `@brutalway/dependency-cruiser-config`.

## One way to write each thing

Function declarations, `type` over `interface`, `for...of` over `forEach`, imports through an alias, no comments, no `index.ts`, no `export *`.

Checked by Oxlint, with [`@brutalway/oxlint-config-typescript`](../../packages/configs/oxlint-config-typescript) and the config of each stack.

```
error eslint(no-restricted-imports): '../../shared/features/todos/useTodos.ts' import is restricted from being used by a pattern. help: No relative imports: use an alias (@/, @test-support/ or @test-e2e/).
error no-comments(disallowComments): Comments are forbidden
```

Directives like `oxlint-` and `@ts-expect-error` are allowed. Anything else a comment would say goes in a name.

At the `brutal` level, the default, a function holds 25 lines at most, blank lines not counted, and nests blocks and callbacks 3 levels deep at most. It takes 4 parameters at most and declares 5 local variables at most, each name of a destructuring counted. Tests have neither limit on length nor on variables. A file declares 5 top-level functions at most, exported or not.

The size limits depend on the rigor level, set by `typescriptPreset(level)` and by `--level` of `create-brutal`. `permissive` has none: it keeps the architecture, dead code and bug rules. `rigorous` allows 50 lines per function, 300 per file, blocks nested 4 levels deep and 120 columns. `brutal` is the level described here, with 100 columns, a tab counting as 2 of them (`typescriptPreset('brutal', { tabWidth })` changes it). At every level with a width, a line that is only an import (side-effect imports included), an `export … from` declaration or a line of a `jest.mock`/`vi.mock` that only holds module paths is exempt, since the layout's paths make import paths long and Prettier cannot wrap a one-specifier import; strings and code stay under the limit. The [config](../../packages/configs/oxlint-config-typescript#choose-a-rigor-level) lists every limit.

Prettier wraps lines at 100 columns, with [`@brutalway/prettier-config`](../../packages/configs/prettier-config).

```
error eslint(max-lines-per-function): The function `TodoItem` has too many lines (32). Maximum allowed is 25.
error function-size(max-variables): This function declares 8 variables, 5 at most: split it, or group the values that go together in a type.
```

## Names and places

A file with a single export is named after it. Nothing is exported by default, except in the files a tool loads by their default export, such as `vite.config.ts`. An exported type lives in an `XTypes.ts`, an exported constant in an `XConfig.ts`, a hook in a `useX.ts`.

Files are placed by kind. One file of a kind stays at the root of its folder. Two or more move into the folder of their kind: `components/`, `hooks/`, `lib/`, `routes/` and so on. No folder is empty, and none holds a single child.

On react-native, code that differs on one platform goes in a variant next to its base, `useScreenTitle.web.ts` beside `useScreenTitle.ts`, when the two versions import different modules, so that a native build never bundles a web-only package. When only a value changes, `Platform.select` stays in the file. A variant has the kind of its base and counts as one file with it.

A store lives at the root or in the `stores/` folder of a feature or a shared feature, and its double keeps the same path under `test/support/mocks/` (`stores-in-their-folder`). A store file named `xStore` exports `xStore` and, optionally, `xActions`, and nothing else, and an `xSelectors.ts` file only exports functions named `selectX`.

Checked by [`@brutalway/eslint-plugin-file-named-after-export`](../../packages/plugins/eslint-plugin-file-named-after-export) for the names, by [`@brutalway/eslint-plugin-store-layout`](../../packages/plugins/eslint-plugin-store-layout) for the store files and by [`@brutalway/check-tree`](../../packages/tools/check-tree) for the tree. On vite, next and react-native, the store rule comes with [`@brutalway/oxlint-config-zustand`](../../packages/configs/oxlint-config-zustand), which loads the plugin as an Oxlint JS plugin and adds the selector rules.

```
src/domains/todos/features/todo-stats/hooks holds a single child: move it up one level and delete the folder
src/domains/todos/shared/features/todos holds 2 lib files (normalizeTitle.ts, percent.ts): move them into lib/
```

## Visible text

On vite, next and react-native, no text the user can read is written in JSX, nor in `aria-label`, `placeholder`, `title` or `alt`, nor on React Native in `accessibilityLabel` or `accessibilityHint`. It goes in the `locales/en/` folder of its feature and through `t()`.

Checked by [`@brutalway/oxlint-config-i18next`](../../packages/configs/oxlint-config-i18next), then by `i18next-cli`, which fails on a missing or an unused key.

Known gap: the VS Code extension i18n-ally has not been checked against the per-feature `locales/` folders, and the generated projects ship no `.vscode/settings.json` for it. Tracked in [#155](https://github.com/Elnop/brutalway/issues/155).

```
error i18next(no-literal-string): disallow literal string: <p className="todo-stats-chip">{progress}% done</p>
```

## Dependencies and dead code

Every dependency in `package.json` is pinned to an exact version. No export, file or dependency goes unused.

Checked by [`@brutalway/check-repo`](../../packages/tools/check-repo) for the versions and by knip for the dead code. knip runs twice, the second time with `--production`, which leaves the tests out: a file or an export that only tests use is reported too.

```
Unused files (1)
src/domains/todos/features/todo-stats/useTodoProgress.ts
```

## Docs

Every path in backticks, link and anchor of the README and of `docs/` exists. A Markdown file holds 300 lines at most. A doc that cites a file you changed, when the doc did not change too, is reported so you read it again before it says something false.

Checked by [`@brutalway/check-doc-links`](../../packages/tools/check-doc-links) for the paths, links and anchors, by [`@brutalway/check-doc-length`](../../packages/tools/check-doc-length) for the length and by [`@brutalway/check-doc-sources`](../../packages/tools/check-doc-sources) for the citations. check-doc-length fails above `docLength.maxLines` in `package.json`, and its `split` command cuts a long doc into a folder along its headings and rewrites the links that point into it. check-doc-sources only warns and always exits with 0, since a file can change without making its doc false: a doc cites a file by a path in inline code or by a relative link, and `docSources.ignoreSources` lists the cited files that change too often to warn about, `package.json` and `package-lock.json` by default.

```
docs/roadmap.md has 412 lines, more than 300: run check-doc-length split docs/roadmap.md to see how it would be split along its headings, then add --write.
src/app/App.tsx changed, and docs/architecture.md:12 cites it but did not change: check that what it says about it still holds.
```

## Secrets and exceptions

No secret is committed: an API key, a token, a private key or a connection string with a password in a file git would commit fails the check, a `.env` that `.gitignore` lists excepted. A value that is public by design goes in `.gitleaksignore`. The ways around a check, disable directives, `@ts-expect-error`, the known-violations files, the ignore lists of knip and jscpd and `.gitleaksignore`, only shrink: a count higher than at the fork point with the main branch fails, and a rule that is new starts at 0, or at the number under `newRules` in `package.json`.

Checked by [`@brutalway/check-secrets`](../../packages/tools/check-secrets), which runs gitleaks, and by [`@brutalway/check-exceptions`](../../packages/tools/check-exceptions).

```
src/features/sync/syncClient.ts:4 github-pat: Uncovered a GitHub Personal Access Token, potentially leading to unauthorized repository access and sensitive content exposure. Remove it and revoke it, or, if it is public by design, add src/features/sync/syncClient.ts:github-pat:4 to .gitleaksignore
oxlint-disable no-console: 3 exceptions now, 2 at the fork point 1bc47e5: fix the code instead of adding an exception
```

## With an AI agent

[`@brutalway/agent-hook`](../../packages/tools/agent-hook) runs Oxlint and stylelint on each file Claude Code edits, check-repo and check-tree on each file it creates, check-doc-links `--local` on each file it creates and each Markdown file it edits, and sends the errors back to the agent before it moves on. The templates install it with the `claude-hook` option. In any other project where `@brutalway/agent-hook` is installed, the `brutal-checks` Claude Code plugin runs it without editing `.claude/settings.json`.
