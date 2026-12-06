# Common rules

The rules every template shares, the tool that enforces each one and the message it prints. The rules that belong to one stack are in that template's `docs/reference/verifications.md`: [template-vite](../../templates/vite/docs/reference/verifications.md), [template-next](../../templates/next/docs/reference/verifications.md), [template-react-native](../../templates/react-native/docs/reference/verifications.md), [template-fastify](../../templates/fastify/docs/reference/verifications.md), [template-package](../../templates/package/docs/reference/verifications.md).

The words feature, sub-feature, shared feature, kind folder and consumer are defined in the [glossary](glossary.md).

All of them run in `npm run check`, in the pre-commit hook and in CI. The messages below come from a project created with `npm create brutal`.

template-react-native has no CSS, so stylelint does not run there. The colors, sizes and fonts come from the theme object of `src/shared/theme/ThemeConfig.ts`, and [`@brutalway/oxlint-config-react-native`](../../packages/configs/oxlint-config-react-native) rejects a literal in a `StyleSheet.create` and a style object written in JSX. The template extends it.

## Layers

`src/` has three layers: `app`, `features` and `shared`. A layer imports only the layers below it, and `app` imports features only: what it needs, like a page frame or the server setup, is a feature. Two features never import each other. `src/shared/` holds one folder per shared feature, named after its concept, and two shared features never import each other. Inside a feature or a shared feature, a sub-feature (`features/<y>/`) imports neither its siblings nor the root of its parent, and a shared feature of its `shared/` (`shared/<y>/`) imports neither another shared feature, nor a sub-feature, nor the root of its parent. check-tree rejects a folder these layers do not name and a file at the root of a `shared/`. It also rejects a file of a shared feature that a single feature uses, tests not counted, which moves into that feature, and a shared feature whose files, tests aside, form two groups that never import each other, which splits in two.

The folders of template-vite, as `npm create brutal` writes them. A solid arrow is an import that passes the check, a dotted one an import that fails it.

```mermaid
flowchart TB
  app["src/app/"]
  subgraph features["src/features/"]
    direction LR
    stats["todo-stats/"] -. another feature .-x list["todo-list/"]
  end
  subgraph shared["src/shared/"]
    todos["todos/"]
  end
  app --> features
  features --> shared
```

One level down, inside `src/features/todo-list/`:

```mermaid
flowchart TB
  list["src/features/todo-list/"]
  editor["features/todo-editor/"]
  subgraph listShared["shared/"]
    direction LR
    form["title-form/"] -. another shared feature .-x input["title-input/"]
  end
  list --> editor
  editor --> listShared
  editor -. its parent .-x list
```

Checked by dependency-cruiser, with [`@brutalway/dependency-cruiser-config`](../../packages/configs/dependency-cruiser-config).

```
error no-cross-feature: src/features/todo-stats/useTodoProgress.ts → src/features/todo-list/useTodoList.ts
  A feature never imports another feature: move what they share down to
  a shared feature in src/shared/, named after its concept.
```

The templates run it with `--output-type err-long`, so each error comes with the comment of its rule.

## Roles

On the front end, a component is an orchestrator (`XContainer`, `XLayout`, `XPage`), which composes presenters and may read stores through hooks, or a presenter, which only gets props. An orchestrator reaches server data through a hook, never through an `xClient.ts`, and `src/app/` imports the orchestrators of a feature, never its presenters. A presenter reaches no store through any chain of imports, renders no orchestrator, and does no formatting, sorting or filtering. No orchestrator lives in a `shared/`.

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
error eslint(no-restricted-imports): '../../shared/todos/useTodos.ts' import is restricted from being used by a pattern. help: No relative imports: use an alias (@/, @test-support/ or @test-e2e/).
error no-comments(disallowComments): Comments are forbidden
```

Directives like `oxlint-` and `@ts-expect-error` are allowed. Anything else a comment would say goes in a name.

At the `brutal` level, the default, a function holds 25 lines at most, blank lines not counted, and nests blocks and callbacks 3 levels deep at most. It takes 4 parameters at most and declares 5 local variables at most, each name of a destructuring counted. Tests have neither limit on length nor on variables. A file declares 5 top-level functions at most, exported or not.

The size limits depend on the rigor level, set by `typescriptConfig(level)` and by `--level` of `create-brutal`. `permissive` has none: it keeps the architecture, dead code and bug rules. `rigorous` allows 50 lines per function, 300 per file, blocks nested 4 levels deep and 120 columns. `brutal` is the level described here, with 100 columns. The [config](../../packages/configs/oxlint-config-typescript#choose-a-rigor-level) lists every limit.

Prettier wraps lines at 100 columns, with [`@brutalway/prettier-config`](../../packages/configs/prettier-config).

```
error eslint(max-lines-per-function): The function `TodoItem` has too many lines (32). Maximum allowed is 25.
error function-size(max-variables): This function declares 8 variables, 5 at most: split it, or group the values that go together in a type.
```

## Names and places

A file with a single export is named after it. Nothing is exported by default, except in the files a tool loads by their default export, such as `vite.config.ts`. An exported type lives in an `XTypes.ts`, an exported constant in an `XConfig.ts`, a hook in a `useX.ts`.

Files are placed by kind. One file of a kind stays at the root of its folder. Two or more move into the folder of their kind: `components/`, `hooks/`, `lib/`, `routes/` and so on. No folder is empty, and none holds a single child.

On react-native, code that differs on one platform goes in a variant next to its base, `useScreenTitle.web.ts` beside `useScreenTitle.ts`, when the two versions import different modules, so that a native build never bundles a web-only package. When only a value changes, `Platform.select` stays in the file. A variant has the kind of its base and counts as one file with it.

A store file named `xStore` exports `xStore` and, optionally, `xActions`, and nothing else, and an `xSelectors.ts` file only exports functions named `selectX`.

Checked by [`@brutalway/eslint-plugin-file-named-after-export`](../../packages/plugins/eslint-plugin-file-named-after-export) for the names, by [`@brutalway/eslint-plugin-store-layout`](../../packages/plugins/eslint-plugin-store-layout) for the store files and by [`@brutalway/check-tree`](../../packages/tools/check-tree) for the tree. On vite, next and react-native, the store rule comes with [`@brutalway/oxlint-config-zustand`](../../packages/configs/oxlint-config-zustand), which loads the plugin as an Oxlint JS plugin and adds the selector rules.

```
src/features/todo-stats/hooks holds a single child: move it up one level and delete the folder
src/shared holds 2 lib files (normalizeTitle.ts, percent.ts): move them into lib/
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
src/features/todo-stats/useTodoProgress.ts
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
