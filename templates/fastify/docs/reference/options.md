# Options

`npm create brutal@latest` creates a project from this template and asks one question per option below. Each answer adds or removes files, dependencies and scripts, and edits the docs to match, so whatever you pick, the project passes `npm run check` on the first run.

```sh
npm create brutal@latest my-api -- --stack fastify
```

## Create a project without questions

A yes/no option takes `--<option>` or `--no-<option>`, and `--yes` takes the default of every question left:

```sh
npm create brutal@latest my-api -- --stack fastify --no-database --yes
```

A preset file holds the same answers, and flags override it:

```json
{ "stack": "fastify", "git": true, "install": true, "options": { "swagger": false } }
```

```sh
npm create brutal@latest my-api -- --preset fastify.json --yes
```

## Every option

| Flag | Values | Default | Cannot be used with |
|---|---|---|---|
| `--level` | `permissive`, `rigorous`, `brutal` | `brutal` |  |
| `--[no-]example` | yes, no | yes |  |
| `--[no-]swagger` | yes, no | yes |  |
| `--[no-]database` | yes, no | yes |  |
| `--[no-]unit-tests` | yes, no | yes |  |
| `--[no-]claude-hook` | yes, no | yes |  |
| `--[no-]ci` | yes, no | yes |  |
| `--package-manager` | `npm`, `pnpm` | `npm` |  |

Every combination works.

`example`, `claude-hook` and `ci`, along with `git` and `install`, work the same on every stack and are described in the [create-brutal reference](https://github.com/Elnop/brutalway/tree/main/packages/tools/create-brutal#every-stack). Here, without the example, the list `appFeatures()` returns, in `src/app/appFeatures.ts`, is empty, so `src/app/buildApp.ts` only creates the server, and the two features of the example, `createTestServer.ts` and `fakeTodoServices.ts` of `test/support/`, and `docs/reference/endpoints.md` are removed. The double of `openDatabase` stays, with its `buildApp.test.ts`. The Swagger UI, if kept, is titled with the project name.

## level

How strict the lint is. The checks of architecture and dead code, and the rules that catch bugs, are the same at every level:

- `permissive`: no limit of size or style
- `rigorous`: 50 lines per function, blocks nested 4 levels deep at most, 4 parameters, a cognitive complexity of 15, 300 lines per file and 120 columns
- `brutal`: 25 lines per function, blocks nested 3 levels deep at most, 4 parameters, a cognitive complexity of 15, 5 local variables per function, 5 functions per file and 100 columns

The level is the argument of `typescriptConfig()` in `oxlint.config.ts`, and `docs/reference/verifications.md` lists the limits it applies. Moving up a level later means changing that argument.

## swagger

Without it, there is no Swagger UI on `/docs`: `src/features/http-server/swaggerTheme.css` and `@fastify/swagger-ui` are removed. `@fastify/swagger` and `openapi-types` stay installed, because `fastify-type-provider-zod` needs them.

## database

Without it, `src/features/database/` and the `DATABASE_PATH` variable are removed, and nothing uses `node:sqlite`. The example keeps its todos in a `Map` at the top of `src/domains/todos/shared/features/todos/todosQueries.ts`, which has the same functions: both services call `createTodosQueries()` and see the same todos, and the routes do not change. The service tests of `test/integration/` start from an emptied store, `buildApp.test.ts` has no double and `test/support/mocks/` goes with its entry in `knip.json`, since nothing opens a database to replace.

## unit-tests

Without it, `test/` (the unit and integration tests, `test/support/` and its doubles), the `test` script, `@brutalway/oxlint-config-node-test` and `@brutalway/oxlint-config-testing` are removed, along with the test step of the CI workflow. `oxlint.config.ts` no longer extends `testingConfig`, `package.json` loses the `#test-support/*` entry of `imports`, and `knip.json` loses the entry that reads `test/support/mocks/`. check-tree still checks `test/unit/` and `test/integration/`, so a test added later goes at the path of its source.

## package-manager

`pnpm` writes the project for pnpm: a `packageManager` field in `package.json`, a `pnpm-workspace.yaml` that holds the build scripts allowed to run, the overrides and `saveExact`, and every command of the hook, the CI workflow, the scripts and the docs written with `pnpm`. `pnpm-lock.yaml` replaces `package-lock.json`, and `.npmrc` goes. create-brutal runs `pnpm install` when it installs, so pnpm has to be installed first: `npm install --global pnpm`.
