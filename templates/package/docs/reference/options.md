# Options

`npm create brutal@latest` creates a project from this template and asks one question per option below. Each answer adds or removes files, dependencies and scripts, and edits the docs to match, so whatever you pick, the project passes `npm run check` on the first run. The project starts at version 0.1.0 and is not `private`, so it can be published.

```sh
npm create brutal@latest my-lib -- --stack package
```

## Create a project without questions

A yes/no option takes `--<option>` or `--no-<option>`, and `--yes` takes the default of every question left:

```sh
npm create brutal@latest my-lib -- --stack package --no-example --no-bin --yes
```

A preset file holds the same answers, and flags override it:

```json
{ "stack": "package", "git": true, "install": true, "options": { "release": false } }
```

```sh
npm create brutal@latest my-lib -- --preset lib.json --yes
```

## Every option

| Flag | Values | Default | Cannot be used with |
|---|---|---|---|
| `--level` | `permissive`, `rigorous`, `brutal` | `brutal` |  |
| `--[no-]example` | yes, no | yes |  |
| `--[no-]bin` | yes, no | yes |  |
| `--[no-]release` | yes, no | yes |  |
| `--[no-]unit-tests` | yes, no | yes |  |
| `--[no-]claude-hook` | yes, no | yes |  |
| `--[no-]ci` | yes, no | yes |  |
| `--package-manager` | `npm`, `pnpm` | `npm` |  |

Every combination works.

`example`, `claude-hook` and `ci`, along with `git` and `install`, work the same on every stack and are described in the [create-brutal reference](https://github.com/Elnop/brutalway/tree/main/packages/tools/create-brutal#every-stack). Here, without the example, `src/domains/` and the `todo` files go, and the `"."` export is a `greet.ts` in `src/`: a single `greet` function to replace, since the lint rules refuse an empty module. `test/integration/` and `test/support/mocks/` go with the todo files, and the entry of `knip.json` that reads the mocks with them.

## level

How strict the lint is. The checks of architecture and dead code, and the rules that catch bugs, are the same at every level:

- `permissive`: no limit of size or style
- `rigorous`: 50 lines per function, blocks nested 4 levels deep at most, 4 parameters, a cognitive complexity of 15, 300 lines per file and 120 columns
- `brutal`: 25 lines per function, blocks nested 3 levels deep at most, 4 parameters, a cognitive complexity of 15, 5 local variables per function, 5 functions per file and 100 columns

The level is the argument of `typescriptConfig()` in `oxlint.config.ts`, and `docs/reference/verifications.md` lists the limits it applies. Moving up a level later means changing that argument.

## bin

With it, `package.json` has a `bin` next to the export: the `todo` command of `src/todo.ts`, or, without the example, a `cli.ts` in `src/` that prints the project name under a command of the same name. tsdown builds it with the export.

Without it, `package.json` has no `bin`, `src/todo.ts` and its test are removed, and only the export is built and tested.

## release

With it, the project publishes to npm with changesets: `@changesets/cli`, `.changeset/`, the `release` script, `docs/guides/publish.md` and `.github/workflows/release.yml`, which opens the release pull request and publishes each merged version through trusted publishing, with provenance.

Without it, all of these are removed, and `.github/` too when `ci` is off.

## unit-tests

Without it, `test/` (the unit and integration tests, `test/support/` and its doubles), the `test` script, `@brutalway/oxlint-config-node-test` and `@brutalway/oxlint-config-testing` are removed, along with the test step of the CI and release workflows. `oxlint.config.ts` no longer extends `testingConfig`, `package.json` loses the `#test-support/*` entry of `imports`, and `knip.json` loses the entry that reads `test/support/mocks/`. check-tree still checks `test/unit/` and `test/integration/`, so a test added later goes at the path of its source.

## package-manager

`pnpm` writes the project for pnpm: a `packageManager` field in `package.json`, a `pnpm-workspace.yaml` that holds the build scripts allowed to run, the overrides and `saveExact`, and every command of the hook, the CI workflow, the scripts and the docs written with `pnpm`. `pnpm-lock.yaml` replaces `package-lock.json`, and `.npmrc` goes. create-brutal runs `pnpm install` when it installs, so pnpm has to be installed first: `npm install --global pnpm`.
