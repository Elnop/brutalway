# Layout

```
src/
  todo.ts           bin: the todo command
  todos.ts          the "." export
  features/         one folder per feature, never imported by another feature
  domains/          one folder per domain: members around a private shared/
  shared/features/  one folder per shared feature, the code several features use
test/
  unit/             the tests, at the path of their source
  integration/      the tests with real collaborators, at the path of their source
  support/          the helpers several tests share, and mocks/ for the doubles
```

Each entry point is a file at the root of `src/`, listed in `bin` or `exports` of `package.json` and in `tsdown.config.ts`. Nothing but a test imports it: an entry point composes the features the way the `app` layer does in an app, and there is no `app` folder.

Each layer only imports the layers below it. The todo example is the domain `src/domains/todos/`. The `Todo` type is in the shared feature `src/shared/features/todos/`, since the entry points and the domain both use it. The shared feature `src/domains/todos/shared/features/todos/` holds `todosFile.ts`, the only file that reads and writes the todos, and the members `src/domains/todos/features/add-todo/`, `src/domains/todos/features/list-todos/` and `src/domains/todos/features/complete-todo/` all use it without knowing each other. The three share one file, so they are a domain: its `shared/` is private, and nothing outside the domain imports it. Imports go through the `#src/` alias declared in the `imports` field of `package.json`.

The `shared/features/` folder of `src/` holds one folder per shared feature, named after its concept, and no file at its root. Each file of a shared feature has two consumers at least, features or entry points, or is imported by a file of its shared feature that has them. The files of a shared feature import each other into one group: two groups that never import each other make two shared features. A shared feature never imports another shared feature.

A feature or a shared feature that grows holds sub-features in `features/<y>/` and the shared features they have in common in `shared/features/<y>/`, next to its kind folders. Each of them can do the same, down to ten levels. check-tree rejects any other folder name there.

`test/unit/` and `test/integration/` mirror `src/`: a test sits at the path of its source, `x.ts` being tested by `x.test.ts`. A source needs no test, but a test needs its source at that path, so moving a source means moving its test: `npx check-tree src --fix` does it.

## Words

A feature is a folder of the `features/` folder of `src/`, named after what it does. A domain is a folder of the `domains/` folder of `src/` that groups features, its members, around a `shared/` that only the domain imports: a member is a feature for every rule, and a domain holds no code of its own. A sub-feature is a feature inside a feature or a shared feature, in its `features/` folder. A shared feature is a folder of a `shared/`, named after its concept: the `shared/features/<x>/` folder of `src/` holds code several features use, and the `shared/` of a feature holds code several of its sub-features use. A kind folder (`lib/`, `types/`, `configs/`...) gathers the files of one kind once there are two of them. A consumer of a shared feature is a feature, a sub-feature or another shared feature that imports it. A test is never a consumer, since it lives in `test/`. An entry point is a file a tool loads rather than another file of `src/`: every file at the root of `src/`, a bin or an export. The [brutalway glossary](https://github.com/Elnop/brutalway/blob/main/docs/reference/glossary.md) defines every term the checks print.
