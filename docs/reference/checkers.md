# Checkers by stack

Every tool `npm run check` runs, with `brutal-check` ([`@brutalway/check`](../../packages/tools/check)), in a project created with `npm create brutal@latest`, the stacks that run it and what it rejects. The pre-commit hook and CI run the same command. The details and the messages are in each template's `verifications.md`: [vite](../../templates/vite/docs/reference/verifications.md), [next](../../templates/next/docs/reference/verifications.md), [react-native](../../templates/react-native/docs/reference/verifications.md), [fastify](../../templates/fastify/docs/reference/verifications.md), [package](../../templates/package/docs/reference/verifications.md). The rules themselves, grouped by theme, are in [Common rules](rules.md).

```mermaid
flowchart LR
  edit["Claude Code edits a file"] --> onEdit["agent-hook: Oxlint, stylelint, check-doc-links --local on Markdown"]
  create["Claude Code creates a file"] --> onCreate["agent-hook: check-repo, check-doc-links --local, check-tree"]
  commit["git commit"] --> check["npm run check"]
  push["push or pull request"] --> ci["CI"] --> check
  ci --> tests["npm test, npm run build"]
  check --> tools["Prettier, tsc, Oxlint, dependency-cruiser, check-tree, jscpd, check-doc-*, check-repo, knip, check-secrets, check-exceptions"]
```

The agent hook only reads the file it was given, and only with the `claude-hook` option. The pre-commit hook and CI run the whole project.

## Every stack

| Checker | Config | vite | next | react-native | fastify | package | What it rejects |
|---|---|---|---|---|---|---|---|
| Prettier | [`@brutalway/prettier-config`](../../packages/configs/prettier-config) | yes | yes | yes | yes | yes | a file not formatted: single quotes, trailing commas, 100 columns |
| tsc | [`@brutalway/tsconfig`](../../packages/configs/tsconfig) | `react-vite.json` | `react-vite.json` | `base.json` | `node.json` | `node.json` | a type error, with `strict` and every extra strictness flag on |
| Oxlint | [`@brutalway/oxlint-config-typescript`](../../packages/configs/oxlint-config-typescript) and the config of the stack | yes | yes | yes | yes | yes | comments, relative imports, `index.ts`, `export *`, a file not named after its single export, at the Brutal level, a function over 25 lines, 4 parameters or 5 variables, a file over 5 top-level functions |
| dependency-cruiser | [`@brutalway/dependency-cruiser-config`](../../packages/configs/dependency-cruiser-config) | `layers` | `layers` | `layers` | `server` | `library` | an import that goes up a layer, crosses features or members of domains, reaches a sub-feature from outside its parent or the private `shared/` of a domain or of a feature, a cycle, a file of `test/` or a devDependency imported by production code, a unit test that imports more of `src/` than its source |
| check-tree | [`@brutalway/check-tree`](../../packages/tools/check-tree) | yes | yes | yes | yes | `"rootEntries": true` | an empty folder, a kind folder holding a single file, two files of a kind outside their folder, a file in `styles/`, `types/` or `configs/` that is not of that kind (`kind-folder-content`), a folder the layout does not name (`src/shared/<x>/` instead of `src/shared/features/<x>/`), a file at the root of a domain, a `features/`, a `domains/` or a `shared/` |
| jscpd | `.jscpd.json` | yes | yes | yes | yes | yes | a block of 8 lines or 120 tokens that appears twice in `src/` |
| check-doc-length | [`@brutalway/check-doc-length`](../../packages/tools/check-doc-length) | yes | yes | yes | yes | yes | a Markdown file over 300 lines |
| check-doc-sources | [`@brutalway/check-doc-sources`](../../packages/tools/check-doc-sources) | yes | yes | yes | yes | yes | warns, without failing, when a cited file changed and the doc did not |
| check-doc-links | [`@brutalway/check-doc-links`](../../packages/tools/check-doc-links) | yes | yes | yes | yes | yes | an external link that answers `404` or `410`, or whose domain is gone, a relative link to a missing file, a fragment that matches no heading, an inline-code path starting with one of `docLinks.pathPrefixes` that does not exist (`--local` skips the web check) |
| check-repo | [`@brutalway/check-repo`](../../packages/tools/check-repo) | yes | yes | yes | yes | `"dependencyTypes": ["devDependencies"]` | a dependency not pinned to an exact version, a folder holding a subfolder `allowedSubfolders` does not name |
| knip | `knip.json` | yes | yes | yes | yes | yes | an unused export, file or dependency, a package used without being declared, and with `--production` a file or an export of `src/` that only a test uses |
| check-secrets | [`@brutalway/check-secrets`](../../packages/tools/check-secrets) | yes | yes | yes | yes | yes | a secret in a file git would commit, found by gitleaks: an API key, a token, a private key, a connection string with a password. A `.gitignore`d `.env` is not read |
| check-exceptions | [`@brutalway/check-exceptions`](../../packages/tools/check-exceptions) | yes | yes | yes | yes | yes | a list of exceptions that grew since the fork point with the main branch: disable directives, `@ts-expect-error`, the known-violations files, `oxlint-suppressions.json`, the ignore lists of knip and jscpd, `.gitleaksignore`. A new rule starts at 0, or at its `newRules` count |

The package stack pins only its devDependencies: `dependencies` and `peerDependencies` keep their ranges.

A unit test sits in `test/unit/` and an integration test in `test/integration/`, each at the path of its source, check-tree keeps that mirror, and a helper several tests share goes in `test/support/`. A test double of `src/<p>` lives at `test/support/mocks/<p>`, and one of an npm package at `test/support/mocks/node-packages/<package>.ts`, the package being in `package.json`: check-tree reports a double with no source (`orphan-mock`), no installed package (`orphan-package-mock`), or a file of `test/support/mocks/` that is not `.ts` or `.tsx` (`not-a-double`). An integration test imports at runtime only its entry and the files its entry imports directly, check-tree reports the others (`integration-bound`; a test of `test/integration/` may also import any `xStore.ts` to seed and read its state), and that rule needs the `type-only` tag of dependency-cruiser on type imports: the default parser gives it up to TypeScript 6 (check-tree forces `tsPreCompilationDeps: true`), `parser: 'swc'` on TypeScript 7.0. `npm run check` runs knip twice: the second run, `knip --production`, only reads `src/`, so a file or an export that only a test reaches is reported. dependency-cruiser keeps production code from importing `test/`, and a unit test from importing more of `src/` than its source, its own `.json`, the value kinds (`xConfig.ts`, `xTypes.ts`, `xKeys.ts`, `xError.ts`) and types.

## Oxlint config of each stack

An arrow from a config reads "extends", an arrow from a template reads "installs".

```mermaid
flowchart BT
  typescript["oxlint-config-typescript"]
  react["oxlint-config-react"]
  zustand["oxlint-config-zustand"]
  node["oxlint-config-node"]
  vitest["oxlint-config-vitest"]
  reactVite["oxlint-config-react-vite"] --> react & zustand & vitest
  next["oxlint-config-next"] --> react & zustand & vitest
  reactNative["oxlint-config-react-native"] --> react & zustand
  fastify["oxlint-config-fastify"] --> node
  i18next["oxlint-config-i18next"]
  nodeTest["oxlint-config-node-test"]
  templateVite["template-vite"] --> typescript & reactVite & i18next
  templateNext["template-next"] --> typescript & next & i18next
  templateReactNative["template-react-native"] --> typescript & reactNative & i18next
  templateFastify["template-fastify"] --> typescript & fastify & nodeTest
  templatePackage["template-package"] --> typescript & node & nodeTest
```

The options of the front-end stacks add the configs of the last table. Every template also installs dependency-cruiser-config, check-tree, check-repo, check-secrets, check-exceptions and the check-doc tools.

| Stack | Config | What it adds to the TypeScript base |
|---|---|---|
| vite | [`@brutalway/oxlint-config-react-vite`](../../packages/configs/oxlint-config-react-vite) | the aliases `@/`, `@test-support/` and `@test-e2e/`, then the configs below |
| next | [`@brutalway/oxlint-config-next`](../../packages/configs/oxlint-config-next) | the `nextjs` plugin of oxlint, where client code and server actions go, then the configs below |
| vite, react-native | [`@brutalway/oxlint-config-react`](../../packages/configs/oxlint-config-react) | hooks rules, props typed with a named `XProps`, callback props named `onX` and render props named `children` or `renderX`, no orchestrator in a `shared/`, `fetch` only in an `xClient.ts` and never in an effect |
| vite, next, react-native | [`@brutalway/oxlint-config-zustand`](../../packages/configs/oxlint-config-zustand) | `xStore.ts` exports only `xStore` and `xActions`, `xSelectors.ts` only `selectX` functions |
| vite, next | [`@brutalway/oxlint-config-vitest`](../../packages/configs/oxlint-config-vitest) | `it()` inside `describe`, `toStrictEqual`, typed mocks, `toThrow` with the expected message |
| vite, next, react-native, unless `i18n` is `none` | [`@brutalway/oxlint-config-i18next`](../../packages/configs/oxlint-config-i18next) | visible text in JSX, `aria-label`, `aria-description`, `aria-placeholder`, `aria-roledescription`, `aria-valuetext`, `placeholder`, `title`, `alt`, `accessibilityLabel`, `accessibilityHint`, the `value` of a submit button, a template literal, or a literal given to `toast`, `alert`, `confirm`, `prompt` or `document.title` |
| react-native | `oxlint.config.ts` | the Jest rules of oxlint: `it()` inside `describe`, `toStrictEqual`, `toBe` for primitives, `toThrow` with the expected message. The routes of `src/app/` are left out of the rules on file names, exports and props, since Expo Router picks them |
| fastify | [`@brutalway/oxlint-config-fastify`](../../packages/configs/oxlint-config-fastify) | `process.env` read only in an `xEnv.ts`, no `app.decorate`, an `async` handler returns its value, Zod schemas in an `xSchemas.ts`, no route in a `shared/` |
| package | [`@brutalway/oxlint-config-node`](../../packages/configs/oxlint-config-node) | the alias `#src/`, `console.error` only, `fetch` only in an `xClient.ts` |
| fastify, package | [`@brutalway/oxlint-config-node-test`](../../packages/configs/oxlint-config-node-test) | `describe` and `it` from `node:test`, `node:assert/strict` |
| all | [`@brutalway/oxlint-config-testing`](../../packages/configs/oxlint-config-testing) | a mock of a `src/` module that does not return the double of `test/support/mocks/<same path>`, a partial mock (`requireActual`, `importActual`, `createMockFromModule`), a double that does not `import type * as Real` from its source or whose export is not typed against the export of the same name |

## Only on the front-end stacks

| Checker | Config | Stacks | What it rejects |
|---|---|---|---|
| stylelint | [`@brutalway/stylelint-config`](../../packages/configs/stylelint-config) | vite, next | a color outside the custom properties of `src/app/globals.css`, with the closest tokens in the message, an `X.module.css` away from its `X.tsx` or holding an unused class |
| i18next-cli | `i18next.config.ts` | vite, next, react-native, unless `i18n` is `none` | a key missing from a language, a key no code uses, and through `i18next-cli types`, an unknown key or a missing `{{name}}` in a call to `t()` |

On vite and next, with the `e2e` option, `npm run e2e` runs Playwright with [`@brutalway/playwright-fixtures`](../../packages/tools/playwright-fixtures), which fails a test when the page throws, when axe-core finds a violation or when the browser reports a CSP violation.

The options of the front-end stacks add their own Oxlint config:

| Option | Config | Stacks | What it rejects |
|---|---|---|---|
| `styling=tailwind` | [`@brutalway/oxlint-config-tailwind`](../../packages/configs/oxlint-config-tailwind) | vite, next | a color that is not a `@theme` token, a heading without `font-display`, code without `font-mono`, `dark:`. Prettier also sorts the classes |
| `ui=shadcn` | [`@brutalway/oxlint-config-shadcn`](../../packages/configs/oxlint-config-shadcn) | vite, next | a raw `<button>`, `<input>`, `<select>` or `<textarea>` when a primitive does the job, an icon outside `lucide-react` |
| `server-state` | [`@brutalway/oxlint-config-tanstack-query`](../../packages/configs/oxlint-config-tanstack-query) | vite, next, react-native | a query key outside an `xKeys` factory, a `staleTime` or `gcTime` outside a named profile, a key missing a variable of its `queryFn`, a `QueryClient` created in a component |
| `server-state` | `noServerFunctionsPreset` of [`@brutalway/oxlint-config-next`](../../packages/configs/oxlint-config-next) | next | a `'use server'` or a `'use cache'`, in a file or in a function |
| `forms` | [`@brutalway/oxlint-config-react-hook-form`](../../packages/configs/oxlint-config-react-hook-form) | vite, next, react-native | a `useForm` without `zodResolver`, validation passed to `register` or a `Controller` |

## With Claude Code

With the `claude-hook` option, [`@brutalway/agent-hook`](../../packages/tools/agent-hook) runs Oxlint and stylelint on each file Claude Code edits, check-repo and check-tree on each file it creates, check-doc-links `--local` on each file it creates and each Markdown file it edits, and sends the errors back before the agent moves on.
