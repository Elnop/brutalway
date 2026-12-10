# Layout

```
src/
  server.ts         reads the env, builds the app, listens
  app/              composes the features: server, database, routes
  features/         one folder per feature, never imported by another feature
  domains/          one folder per domain: members around a private shared/
  shared/features/  one folder per shared feature, the code several features use
test/
  unit/             the tests, at the path of their source
  integration/      the tests of a source with its direct imports, at its path
  support/          the helpers several tests share
```

Each layer only imports the layers below it, and `src/app/` imports features only: the server and its Swagger UI live in `src/features/http-server/`, the connection in `src/features/database/`. The todo example is the domain `src/domains/todos/`. Its shared feature `src/domains/todos/shared/features/todos/` holds the schemas, the types and `todosQueries.ts`, the only file that runs SQL on the todos table, and its members `src/domains/todos/features/todo-list/` and `src/domains/todos/features/todo-stats/` both use it without knowing each other. They share it with nobody else, so they are a domain: its `shared/` is private, and `src/app/` reaches the members only, through their routes and services.

The `shared/features/` folder of `src/` holds one folder per shared feature, named after its concept, and no file at its root. `src/shared/features/env/` is one: the server entry point and the HTTP server both read it. Each file of a shared feature has two consumers at least, features or entry points, or is imported by a file of its shared feature that has them. The files of a shared feature import each other into one group: two groups that never import each other make two shared features. A shared feature never imports another shared feature.

A feature or a shared feature that grows holds sub-features in `features/<y>/` and the shared features they have in common in `shared/features/<y>/`, next to its kind folders. Each of them can do the same, down to ten levels. check-tree rejects any other folder name there.

Inside a feature, a request goes `xRoutes.ts` → `xService.ts` → `xQueries.ts`: a route never runs a query. Services get their dependencies as parameters (`createTodoListService(database)`) and build their queries from them, and `src/app/buildApp.ts` is the one place that opens the database and passes it. `src/app/buildApp.ts` registers the features listed by `appFeatures()`, in `src/app/appFeatures.ts`, one entry each and in that order. Imports go through the `#src/` alias declared in the `imports` field of `package.json`.

`test/unit/` and `test/integration/` mirror `src/`: a test sits at the path of its source, `x.ts` being tested by `x.test.ts`. A source needs no test, but a test needs its source at that path, so moving a source means moving its test: `npx check-tree src --fix` does it.

## Words

A feature is a folder of the `features/` folder of `src/`, named after what it does. A domain is a folder of the `domains/` folder of `src/` that groups features, its members, around a `shared/` that only the domain imports: a member is a feature for every rule, and a domain holds no code of its own. A sub-feature is a feature inside a feature or a shared feature, in its `features/` folder. A shared feature is a folder of a `shared/`, named after its concept: the `shared/features/<x>/` folder of `src/` holds code several features use, and the `shared/` of a feature holds code several of its sub-features use. A kind folder (`lib/`, `types/`, `configs/`...) gathers the files of one kind once there are two of them. A consumer of a shared feature is a feature, a sub-feature or another shared feature that imports it. A test is never a consumer, since it lives in `test/`. An entry point is a file a tool loads rather than another file of `src/`: `src/server.ts`. The [brutalway glossary](https://github.com/Elnop/brutalway/blob/main/docs/reference/glossary.md) defines every term the checks print.
