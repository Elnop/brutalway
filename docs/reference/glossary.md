# Glossary

The words the docs, the messages of the checks and `AGENTS.md` use for the parts of a project. Each one has a single meaning, and the paths come from the templates.

## Layer

One of the four folders at the top of `src/`: `app/`, `features/`, `shared/` and `domains/`. A layer imports only the layers below it, and `domains/` sits at the level of `features/`: its members are features. template-package has no `app/`: the files at the root of `src/` play its part. dependency-cruiser checks the imports, check-tree rejects any other folder at that level.

## Feature

A folder of `src/features/` or a member of a domain, named after what it does for the user: `src/features/todo-list/`. It holds everything that thing needs, and deleting the folder deletes the thing. A feature never imports another feature.

## Sub-feature

A feature inside a feature or a shared feature, in its `features/` folder: `src/domains/todos/features/todo-list/features/todo-editor/`. It imports neither its siblings nor the root of its parent, and only its parent feature imports it: `src/app/` and the other features never do. A feature in the `features/` folder of a domain is a member, not a sub-feature.

## Domain

A folder of `domains/` that groups features, or, under `src/shared/domains/`, shared features, around a private `shared/`: `src/domains/user/` with `features/auth/`, `features/profile/` and `shared/features/session/`. A domain has no code of its own: it holds `features/`, `shared/` and `domains/` only, and a domain that needs code of its own is a feature. Domains nest, and the status of a folder never depends on its content: a folder is a domain because it sits in a `domains/`. A feature holds no `domains/`.

## Member

A feature of a domain, in its `features/` folder: `src/domains/user/features/auth/`. A domain is transparent: a member is visible where a feature of `src/features/` is, `src/app/` imports it, and it never imports another member, another feature or a member of another domain. The members of a domain under `src/shared/domains/` are shared features, visible where a root shared feature is.

## Shared feature

A folder of the `features/` of a `shared/`, named after its concept, that holds code several consumers use: `src/shared/features/theme/` for the features, `src/domains/todos/features/todo-list/shared/features/title-input/` for the sub-features of `todo-list`, `src/domains/todos/shared/features/todos/` for the members of `todos`. It is laid out like a feature, so it can hold kind folders, sub-features and its own `shared/`. That `shared/` is private to the feature that holds it: in `src/` and `test/unit/`, only that feature, its sub-features and its test mirror import it, and `feature-shared-private` rejects any other importer. A shared feature never imports another shared feature, each of its files has two consumers at least, and its files form a single group. `shared/` itself holds `features/` and `domains/` only, no file.

Up to `@brutalway/check-tree` 0.7, `src/shared-features/` was a layer of its own next to `src/shared/`. Both merged into `shared/` in 0.8.0.

## Kind and kind folder

The kind of a file is what it is, read from its name: a hook (`useTodos.ts`), a store (`todosStore.ts`), types (`TodosTypes.ts`), a component, a pure function. One file of a kind stays at the root of its folder. From two on, they move into the kind folder: `hooks/`, `stores/`, `types/`, `components/`, `lib/`, and so on. The `categories` option of check-tree replaces the list of kind folders.

## Consumer

A folder that imports a file of a shared feature: a feature of `src/features/` or a domain for `src/shared/`, or a member, a sub-feature, another shared feature or the files of the parent outside them for a nested `shared/`. A sub-feature counts as the feature it sits in, and a domain, nested or not, counts as one consumer. A test is never a consumer. check-tree moves a file that a single consumer uses into that consumer.

## Group of files

The files of a shared feature, linked by their imports in either direction. A shared feature holds a single group: two groups that never import each other are two concepts, and check-tree asks to split them into two shared features. A platform variant is in the group of its base.

## Entry point

A file that a tool loads, not another file of `src/`: the route files of `src/app/`, `src/main.tsx` on vite, `instrumentation.ts` on next, `src/server.ts` on fastify, and every file at the root of `src/` on template-package, where each one is a bin or an export of the package.

## Orchestrator and presenter

An orchestrator is a component named `XContainer`, `XLayout` or `XPage`. It composes presenters, and it is the only kind of component that may read stores and server data, through hooks, to pass them down as props. A layout or a page with no state is an orchestrator too. A presenter is any other component: it gets props and renders them, and reaches no store through any chain of imports. No orchestrator lives in a shared feature.

## Platform variant

On react-native, a file whose name carries a platform before its extension, next to its base: `useScreenTitle.web.ts` beside `useScreenTitle.ts`. Metro picks it on that platform. It has the kind of its base, counts as one file with it, and gets the consumers of its base.

## Value kind

A file named `xConfig.ts`, `xTypes.ts`, `xKeys.ts` or `xError.ts`, a hook (`useXKeys.ts`) excepted: configuration values, types, query key factories, error classes. Any test may import it, and it imports from `src/` only other value kinds, `.json` and `.md` files (a type of a runtime file counts as an import, an `xSchemas.ts` imported as a type and the types of npm packages excepted), so it stays a leaf (`value-kinds-are-leaves`).

## Builder

A file of `test/support/builders/` that builds the input of a test by calling real pure code of `src/`, a graph structure built with `buildStructure` for instance. It is the only file of `test/support/` allowed to import the runtime of `src/` (`test-support-no-src-runtime`), and it imports local files only from `src/` and `test/`. A double stays in `test/support/mocks/` and keeps the strict limit.

## Double

A fake of a `src/` module, in `test/support/mocks/` at the path of its source: the double of `src/features/cart/cartTotal.ts` is `test/support/mocks/features/cart/cartTotal.ts`. It starts with `import type * as Real` of its source and types every export against the export of the same name, so a changed signature breaks `tsc` (`testing/double-types-its-source`): a function declaration followed by `x satisfies typeof Real.x` for a fake with behaviour, or a typed mock function, `jest.fn<typeof Real.x>()` or `vi.fn<typeof Real.x>(implementation)`, that each test configures with `jest.mocked(x)` or `vi.mocked(x)` imported from `@test-support/mocks/<path>`. A mock of a `src/` module returns it and nothing else (`testing/mocked-source-uses-double`).

## Integration test

A test in `test/integration/<p>.test.ts`, which mirrors one source file, its entry, like `test/unit/`. It imports at runtime that entry and the files the entry imports directly, and nothing deeper, plus any `xStore.ts` to seed and read its state (`integration-bound`): a hook driven with its real store is the typical case.

## Boundary

What a thin adapter wraps: an npm module such as `expo-haptics`, `fetch` or `console`. A test fakes the boundary rather than the adapter, so the adapter itself runs.

## Slice

A word of [Feature-Sliced Design](https://feature-sliced.design/), used here only when the docs talk about FSD. An FSD slice of the `features` layer is a feature, and an FSD slice of the `shared` layer is a shared feature. See [what we take from FSD](../concepts/inspirations.md#feature-sliced-design).
