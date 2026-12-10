# Working on this project

A standalone npm package in TypeScript where every convention is checked by a tool. `docs/reference/layout.md` explains the layout, `docs/reference/commands.md` the commands, `docs/concepts/architecture.md` the patterns it follows and `docs/reference/verifications.md` each rule with the tool that enforces it.

## Before calling a change done

Run `npm run check`: `brutal-check` runs every check that `docs/reference/verifications.md` describes and names the ones that failed. Each message says what to change. Then run `npm test`.

## Conventions worth knowing first

- Each entry point is a file at the root of `src/`, one per bin or export of `package.json`, also listed in `tsdown.config.ts`. Nothing but a test imports it.
- `features/` holds one folder per feature, `shared/features/` one folder per shared feature, for the code several features use, and `domains/` one folder per domain, each one in `src/`, a domain being features, its members, around a `shared/` that only the domain imports. The todo example is the domain `src/domains/todos/`. Each layer only imports the layers below it, and a feature never imports another feature.
- Each entry point has a test that uses it end to end, the way a user does.
- A change worth a release comes with a changeset (`npx changeset`).
- `devDependencies` are pinned to exact versions, `dependencies` and `peerDependencies` keep ranges.
- A unit test sits in `test/unit/`, at the path of its source under `src/`, and imports from `src/` at runtime only that source, plus value kinds (`xConfig.ts`, `xTypes.ts`, `xKeys.ts`, `xError.ts`, which import only types, other value kinds and `.json`). To replace a module of `src/` that the source imports, use a double: a file of `test/support/mocks/` at the path of its source, starting with `import type * as Real from '#src/<path>'` and ending with `x satisfies typeof Real.x`, wired with `mock.module('#src/<path>.ts', { exports: { ...double } })` before a dynamic `await import()` of the unit (see `addTodo.test.ts`; `npm test` passes `--experimental-test-module-mocks`). A thin adapter gets no double: mock what it wraps (`fetch`, `console`, or another npm module) and assert on the effect, not on the adapter. A test that runs a function with its real collaborators goes in `test/integration/`, at the path of that function (see the other `addTodo.test.ts`). A helper that several tests share goes in `test/support/` and is imported through `#test-support/`: code in `src/` that only a test uses fails `knip --production`.
- No comments, no relative imports (`#src/` instead), no `index.ts`.

## Updating from the template

`.brutalway.json` records how create-brutal made this project: never edit it. `npx create-brutal@latest update` merges the changes of the template into the working tree. Resolve the conflicts it leaves like any git conflict, then run `npm install` and `npm run check`.

## When a brutalway tool gets in the way

The checks, their configs and this template come from [brutalway](https://github.com/Elnop/brutalway). When one of them rejects valid code, misses a case it should catch, crashes, or prints a message that does not say what to change, do not work around it in silence with an `oxlint-disable` or a rule turned off. Tell the user what you ran into and offer to report it upstream. Do the same when you see how a rule, a message or the template could be better.

- An issue, through the form that fits: [bug](https://github.com/Elnop/brutalway/issues/new?template=bug.yml), [rule or convention](https://github.com/Elnop/brutalway/issues/new?template=rule.yml) or [template](https://github.com/Elnop/brutalway/issues/new?template=template.yml). Give the package and its version from `package.json`, the smallest code that shows the problem, the message, and what you expected.
- A pull request on brutalway, when the fix is small and clear.

Write the draft and wait for the user's go-ahead before opening anything. `gh issue create --repo Elnop/brutalway --web` then opens the form in the browser.
