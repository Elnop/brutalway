# @brutalway/dependency-cruiser-config

[dependency-cruiser](https://github.com/sverweij/dependency-cruiser) rules for an app split into layers under `src/`:

```
src/app/        composes the features, and imports nothing else
src/features/   one folder per feature
src/domains/    one folder per domain: a group of features that share a private shared/
src/shared/     the code several features use: features/ and domains/ of shared features
test/unit/      the unit tests, at the path of their source
test/support/   the helpers the tests share
test/e2e/       the end-to-end tests
```

A shared feature (`shared/features/todos/`, `shared/features/errors/`) never imports another one. When shared feature A needs code from shared feature B, the two merge, or the code is copied.

A domain only groups: it holds no code of its own, but `features/` (its members), `shared/` (private to the domain) and `domains/` (nested domains). A `shared/` holds `features/` and `domains/`, and a feature or a shared feature holds its files, its folders by type, `features/` and `shared/`. `features/` and `domains/` list names chosen by the project, every other folder a name set by the layout:

```
src/
  app/
  features/
    todo-list/
      features/todo-editor/             sub-feature: only todo-list imports it
      shared/features/title-input/      private to todo-list and its sub-features
  domains/
    user/
      features/auth/                    member: app/ imports it
      features/profile/
      shared/features/session/          private to the domain
      domains/...                       nested domains
  shared/
    features/theme/
    domains/images/
      features/image-picker/            member: every feature imports it
      shared/features/resize/           private to the domain
```

A member of a domain is visible where a feature (or a shared feature, under `src/shared/domains/`) would be. A feature holds no `domains/`: one that needs to group its sub-features is a domain.

## Install

```sh
npm install --save-dev @brutalway/dependency-cruiser-config dependency-cruiser @swc/core
```

`.dependency-cruiser.cjs`:

```js
module.exports = {
  extends: '@brutalway/dependency-cruiser-config/layers',
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.app.json' },
    parser: 'swc',
    enhancedResolveOptions: { extensions: ['.ts', '.tsx', '.js'] },
  },
};
```

A type-only import (`import type`, or a `type` specifier) counts like any other import for every rule of the architecture: a cross-feature type import is a cross-feature import. The config sets `tsPreCompilationDeps: true`, which the default parser needs to see type-only imports, and `parser: 'swc'` always emits them, so the verdict does not depend on the parser. With `parser: 'swc'` and TypeScript 7.0, dependency-cruiser prints a `missing-tsc-transpiler` warning on every run, because `tsPreCompilationDeps: true` asks for `tsc`: it is harmless, since swc extracts the type imports, and dependency-cruiser announces TypeScript 7.1 support. Do not set `tsPreCompilationDeps: false` in your options: it overrides the config and hides the type imports from the default parser. Only the test rules `unit-test-own-source` and `test-support-no-src-runtime` let types through.

Run it with `npx depcruise --output-type err-long src "@(test)"`. depcruise refuses a folder that does not exist, but not a glob that matches nothing: `"@(test)"` matches the `test` folder when there is one and nothing otherwise, so a project without tests, or one that adds them later, runs the same command. The default output only prints the name of the rule, `err-long` adds its comment, which says what to change.

Every file under `test/` counts as a test: the server and library rules let it import what a test may import. A unit test of `test/unit/` is read at the path of its source for the layer rules, so `test/unit/features/cart/...` follows the rules of `src/features/cart/...`.

### shadcn/ui

For a project that keeps the shadcn/ui primitives in `third-party/shadcn/`, outside `src/`, as the registry wrote them, extend `@brutalway/dependency-cruiser-config/shadcn`. Run it on both folders, `depcruise --output-type err-long src third-party`.

### Library

For a published package:

```js
module.exports = {
  extends: '@brutalway/dependency-cruiser-config/library',
  options: { parser: 'swc' },
};
```

A type-only package such as `mdast` (whose types come from `@types/mdast`) does not resolve with `parser: 'swc'`: leave it out with `exclude: { path: '^mdast$' }` in `options`.

### Server

For an API where each shared feature keeps its SQL in an `xQueries.ts` file, its calls to other HTTP APIs in an `xClient.ts` file and its background loops in an `xWorker.ts` file:

```js
module.exports = {
  extends: '@brutalway/dependency-cruiser-config/server',
  options: { parser: 'swc' },
};
```

## Rules

Each rule has a `comment` that says what to do instead.

### Layers

| Rule                                 | Rejects                                                                                                                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shared-not-to-features`             | a shared feature or a member of a shared domain in `src/shared/` importing `app/`, `features/` or `domains/`                                                                              |
| `no-cross-shared`                    | a shared feature in `src/shared/` importing another shared feature. A member of `src/shared/domains/<d>/` counts as a shared feature of the first level, and everything in the domain, its private `shared/` included, never imports a root shared feature or a member of another shared domain |
| `app-only-to-features`               | `src/app/` importing `src/shared/`: what it needs, like a page layout or the server setup, goes into a feature |
| `app-composes-orchestrators` | `src/app/` importing a presenter of a feature or a member of a domain: it imports an `XContainer`, `XLayout`, `XPage` or `XProvider`, and a screen made only of presenters is an `XPage` or an `XLayout` of its feature |
| `features-not-to-app`                | a feature or a domain importing `app/`                                                                                                                                          |
| `no-cross-feature`                   | a feature importing another feature. A member of a domain, nested or not, is a feature of the first level: it imports no other member, no feature and no member of another domain, and no feature imports a member |
| `sub-feature-only-from-parent` | a sub-feature (`features/<s>/` inside a feature or a shared feature) imported from outside its parent, from `app/` for instance. A member of a domain is not a sub-feature |
| `domain-shared-private` | the `shared/` of a domain imported from outside the domain: it is visible to the members, the shared features and the nested domains of the domain, to no one else |
| `feature-shared-private` | the `shared/` of a feature, of a sub-feature, of a member or of a shared feature imported in `src/` or `test/unit/` from outside that feature or shared feature: its sub-features and its test mirror import it, no one else, and a parent imports its sub-feature itself, never its `shared/`. `test/support/` and `test/e2e/` are not checked. The `shared/` of a domain is `domain-shared-private` |
| `domain-shared-not-to-features` | a shared feature of a domain importing a member, a feature or another domain: it sits below them. It imports shared features of `src/shared/` and members of `src/shared/domains/`, and no other shared feature of its domain (`no-cross-sub-shared`) |
| `no-cross-sub-feature` | a sub-feature or a member (`features/<y>/` inside a feature, a shared feature or a domain) importing a sibling or the root of its parent instead of a shared feature of the parent `shared/features/` |
| `no-cross-sub-shared` | a shared feature of the `shared/` of a feature, a domain or a shared feature (`shared/features/<y>/` or `shared/domains/<z>/`) importing another shared feature, a sub-feature, a member or the root of its parent |
| `feature-nesting-too-deep` | a feature, a domain or a shared feature nested more than 10 levels deep, counting each named level                                                                                                    |
| `presenters-are-pure`                | a presenter (any component not named `XContainer`, `XLayout`, `XPage`, `XContent`, `XConfig` or `XProvider`) that reaches a store (`xStore.ts`) or an `xClient.ts` of `src/` through any chain of imports, types included. A presenter that calls `useTodoList`, which reads the store through `useTodos`, is reported. A hook of local state, like a `useCopyToClipboard` built on `useState`, stays allowed |
| `presenters-no-state-libraries`      | a presenter importing `zustand` or `@tanstack/react-query` directly, types included: a presenter reads the state through its orchestrator. Limit: a presenter that reaches `zustand` or `@tanstack/react-query` through a hook that reaches no `xStore.ts` or `xClient.ts` is not reported, by this rule nor by `presenters-are-pure` |
| `presenters-render-presenters`       | a presenter importing an `XContainer`, `XLayout` or `XPage`: render the orchestrator from the orchestrator above, so a presenter never reaches the store of a child |
| `orchestrators-use-hooks` | an `XContainer`, `XLayout` or `XPage` importing an `xClient.ts`: it reads server data through a query or service hook |
| `stores-hold-no-server-data`         | an `xStore.ts` importing an `xClient.ts`, an `xKeys.ts`, a hook or `@tanstack/react-query`                                                                                      |
| `analytics-in-tracker`                | `posthog-js`, `posthog-react-native`, `@segment/analytics-next`, `mixpanel-browser`, `@amplitude/analytics-browser`, `react-ga4` or `@vercel/analytics` imported anywhere but an `analyticsTracker.ts`   |
| `stores-in-their-folder`             | an `xStore.ts` outside the root or the `stores/` folder of a feature or a shared feature, at any depth, in `src/` or as a double under `test/support/mocks/` (the double keeps the path of its store). A domain has no code of its own, so a store at the root of a domain is rejected |
| `no-circular`                        | import cycles                                                                                                                                                                   |
| `no-unresolvable`                    | imports that resolve to no file                                                                                                                                                 |
| `no-prod-to-tests`                   | production code importing a file of `test/` (the runner setup files `jest.setup.ts` and `vitest.setup.ts` at the root count as test code) |
| `unit-test-own-source`               | a unit test of `test/unit/` importing at runtime from `src/` anything but its own source, at the same path (`.ts`, `.tsx` or `.json`, such as `messages.json`), a platform variant of it (a test with a platform suffix, `Banner.web.test.tsx`, may also import the base `Banner.tsx` and the other variants; the suffixes read are the four defaults of check-tree: `web`, `ios`, `android`, `native`), and value kinds (`xConfig.ts`, `xTypes.ts`, `xKeys.ts`, `xError.ts`), never another `.json`. Types come through `import type`, which this rule lets through. A test that drives several files is not a unit test: split it, or move the setup it shares into a fixture of `test/support/` that imports from `src/` only types, value kinds and `.json` files |
| `value-kinds-are-leaves`             | an `xConfig.ts`, `xTypes.ts`, `xKeys.ts` or `xError.ts` of `src/` importing anything of `src/`, as a type too, but other value kinds and `.json` or `.md` files. A hook (`useXKeys.ts`, a name that starts with `use` and an uppercase letter) is not a value kind. A type import of an `xSchemas.ts` is allowed (`z.infer<typeof XSchema>`), a type from an npm package too |
| `value-kinds-only-type-schemas`      | an `xConfig.ts`, `xTypes.ts`, `xKeys.ts` or `xError.ts` of `src/` importing an `xSchemas.ts` at runtime: only `import type` of it is allowed |
| `test-support-no-src-runtime`        | a file of `test/support/` (doubles included) or a runner setup file (`jest.setup.ts`, `vitest.setup.ts`) importing from `src/` anything but types, value kinds, `.json` and `.md` files. A double goes in `test/support/mocks/`, typed with `import type * as Real`. The files of `test/support/builders/` are exempt: a builder may import the runtime of `src/` to build test inputs from real pure code |
| `test-imports-src-and-test-only`     | a file of `test/` or a runner setup file importing a local file outside `src/` and `test/` |
| `not-to-dev-dep`                     | code under `src/` importing a devDependency                                                                                                                                     |

Sub-features and shared features nest like the features they live in: each can hold its own `features/` and `shared/`, under a feature or a shared feature, and the same rules apply at every level, up to 10 levels. Every named level counts, domains and shared features included. Below the first level, the rule names carry the level of the parent, like `no-cross-sub-feature-level-2`.

Under `src/shared/`, nothing leaves its unit of the first level, a root shared feature or a shared domain `src/shared/domains/<d>/` with everything it holds: a member or a private shared feature of a shared domain imports neither a root shared feature nor a member of another shared domain. In a domain of features, a private shared feature imports what is global, the root shared features and the members of the shared domains.

### shadcn/ui

`shadcn` adds these rules to the layers:

| Rule                                         | Rejects                                                                                           |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `third-party-not-to-src`                     | a file under `third-party/` importing `src/`                                                      |
| `third-party-packages-only-from-third-party` | `radix-ui`, `@radix-ui/*` or `class-variance-authority` imported from anywhere but `third-party/` |

Code in `src/` imports the primitives from any layer. `cn` stays allowed in `src/`.

### Library

A package has no `src/app/`: each entry point (a bin, an export of `package.json`) is a file at the root of `src/`, which composes the features the way `src/app/` does in an app. `library` adds these rules to the layers:

| Rule                   | Rejects                                                                       |
| ---------------------- | ----------------------------------------------------------------------------- |
| `entries-not-imported` | a file at the root of `src/` imported by anything but a file of `test/` |
| `no-app-folder`        | a file under `src/app/`                                                       |
| `not-to-dev-dep`       | code under `src/` importing a devDependency that is not also a peerDependency |

### Server

`server` adds five rules to the layers:

| Rule                       | Rejects                                                                                                               |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `routes-not-to-queries`    | an `xRoutes.ts` importing an `xQueries.ts`: routes call their service                                                 |
| `queries-behind-services`  | an `xQueries.ts` imported by anything but a service, a worker, other queries or a test |
| `database-in-queries`      | `node:sqlite`, `pg`, `postgres`, `mysql2` or `better-sqlite3` imported outside an `xQueries.ts`, `src/features/database/`, which opens the connection, and the tests |
| `workers-started-from-app` | an `xWorker.ts` imported by anything but `src/app/`, which starts and stops it with the server, or a test. Since `src/app/` only imports features, a worker lives in a feature |
| `http-in-clients`          | `node:http`, `node:https`, `undici`, `axios`, `got` or `node-fetch` imported outside an `xClient.ts` and the tests    |

`fetch` is a global, so dependency-cruiser does not see it: `@brutalway/oxlint-config-fastify` keeps it in `xClient.ts` files.

## Why

A type-only import is an edge of the graph like any other, so a type does not hide a dependency: the rules that cut layers, the cycles (`no-circular`) and the reachability of `presenters-are-pure` follow it. The test rules `unit-test-own-source` and `test-support-no-src-runtime` are the exception, since a test types its double against the real module with `import type`. The edge carries the `type-only` tag with `parser: 'swc'` whatever `tsPreCompilationDeps` is, and with the default parser only when it is `true`, which the config sets.

dependency-cruiser 18 reads TypeScript through the `typescript` package only up to 6.x. With TypeScript 7, `parser: 'swc'` and `@swc/core` are required, or `.ts` files are not seen at all.

dependency-cruiser rules are regular expressions with one capture per level, so each sub-feature level needs its own rule (so do `sub-feature-only-from-parent`, `domain-shared-private` and `feature-shared-private`, whose capture sits on the importing file), and `feature-nesting-too-deep` rejects what no rule would check.

The shadcn/ui primitives import nothing from the app, so any layer can import them. `cn` merges Tailwind classes, which the app needs for its own components.

A peer dependency such as `oxlint` is often a devDependency too, so the package can be tested. That is why the library `not-to-dev-dep` lets the code import it.
