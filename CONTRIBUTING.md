# Contributing

How to build, check and release this repository. To use brutalway in a project, start with the [README](README.md) instead.

## Layout

| Folder | |
|---|---|
| `packages/` | the published packages, each with its own `package.json`, lockfile and `npm run check`. A package installs the other `@brutalway/*` packages from npm, like any other dependency |
| `templates/` | template-vite, template-fastify and template-package, each with its own `package.json`, lockfile, version and changelog |
| `site/` | the landing page and the docs, made from template-vite and deployed to GitHub Pages at [brutalway.elnop.dev](https://brutalway.elnop.dev/) |
| `docs/` | the guides, the reference and the concepts, also shown on the site |
| `plugins/`, `.claude-plugin/` | the Claude Code plugin and its marketplace |
| `scripts/` | the scripts run from the root: one runs `npm run check`, one runs an npm command in every package, one runs the release, one creates a GitHub release for each published version and each template version, and one keeps the issue labels and the project board in sync |

## Build and check

```sh
nvm use
npm run bootstrap
npm run build
npm run check
```

`npm run bootstrap` runs `npm ci` at the root, in `packages/`, in `templates/` and in each package. Some tests load their package through its built `exports`, so `npm run build` comes first. `npm run check` runs Prettier, tsc and oxlint on the root scripts, then `npm run check` in each package, the doc checks, knip twice (the second time with `--production`, from the entry points `knip.json` marks with `!`) and every test. A step that passes prints one line, such as `knip ok` or `packages/tools/check-tree test ok`, whatever it printed: the checkers are set to fail instead of warning. A step that fails prints its whole output and stops the check. check-doc-sources is the exception, since it lists the docs to read again and still passes: whatever it prints shows up.

To work on a single package, run the same commands from its folder: `npm ci`, `npm run build`, `npm run check`, `npm test`.

A package is checked with the `@brutalway/*` versions published on npm, not with the code next to it. A change to `oxlint-config-typescript` reaches `oxlint-config-node` once it is published and `oxlint-config-node` raises its range.

`npm run matrix` creates projects covering every pair of CLI option values and runs their `npm run check` and `npm test` (`--all` for every combination). With `--local-packages`, the projects install the `@brutalway/*` packages packed from this checkout instead of the versions on npm, so a rule can be tried on both templates before it is published. CI runs it that way, with `--e2e`. The rows with `--package-manager pnpm` install with pnpm, which has to be on the `PATH`: `npm install --global pnpm`.

## Release

Versions are managed with [changesets](https://github.com/changesets/changesets), with two setups: one for the published packages, `create-brutal` included, and one in `templates/` for the templates, which are versioned on their own.

With each change:

- to a published package, add a changeset with `npm run packages:changeset`
- to a template, when it matters to someone starting a project, add one with `npm run templates:changeset`

A changeset that adds a rule, makes a rule stricter or changes a default says so in its first sentence, and says what a project does about it: fix the code, run a command, or add an entry under `newRules` of check-exceptions. The GitHub release of the package is built from it, and [Upgrade brutalway](docs/guides/upgrade.md) sends projects there.

To release:

1. Commit the template changes first: the CLI records the last commit that changed each template when it is built.
2. `npm run release` refuses to start on a working tree with changes. If changesets are pending in either setup, it runs `npm run version` and commits the result as `chore: release`. `npm run version` runs `npm run packages:version`, which bumps the packages and refreshes the lockfiles, then `npm run templates:version`, which bumps the templates and writes their `CHANGELOG.md`. Either one can run alone. The packages that depend on a bumped package keep their ranges, and get a bump only when someone raises it.
3. It then lists what to release: each package and each template whose version has no tag yet, such as `@brutalway/check-tree@0.12.0`, `create-brutal@0.15.0` or `template-vite@0.10.5`. It reinstalls those packages and templates with `npm ci --ignore-scripts`, so a stale or missing `node_modules`, such as the one of a package released for the first time, cannot hide a lockfile change, builds those packages, runs the checks of the root and the `check` and `test` scripts of those packages and templates only, publishes with `changeset publish`, which asks for the npm one-time password once, tags the templates, pushes, and creates every GitHub release.

The release checks only what it publishes. To check the whole repository, after a change to the root scripts or to a config every package shares, run `npm run build` and `npm run check` for the packages and the root, and `npm run matrix -- --local-packages` for the templates, as CI does on each push. A template that depends on a package being released is not checked again by the release: it installs the version on npm, so it only meets the new one when its dependency is raised, in a change of its own.

The site shows each template changelog on the template's page.

## Dependencies

[Renovate](https://docs.renovatebot.com/) opens the update pull requests, configured in `renovate.json`, and nothing merges on its own. It proposes a version only once it has been on npm for 3 days, long enough for a malicious release to be spotted and pulled. It groups them:

- `brutalway packages`: every `@brutalway/*` range in the packages and the root, in one pull request
- `tooling`: oxlint with `@oxlint/plugins` (the Rule types of rule tests only match when both are on the same version), TypeScript, Prettier, knip, tsdown and the other checkers
- `site`: the dependencies of `site/`
- `generated projects`: the templates and the versions the create-brutal stacks write, read from `src/features/stacks/` with a regex. Such a pull request needs a template changeset and a create-brutal changeset before merging
- `GitHub Actions`

## The site

`site/` has its own `package.json` and its own `npm run check`. The site job of CI runs its check, tests and build on every pull request, and the Pages workflow deploys it on each push that changes it.

## The roadmap

The [roadmap](https://brutalway.elnop.dev/docs/brutalway/roadmap/) is rebuilt from the issues on every deploy and daily, so the issues are the only thing to keep up to date. An open issue shows up once it carries one of these labels:

- `triage`: opened by someone outside the project and not read yet, listed apart from the rest
- `todo`: accepted, not started
- `in progress`

The Issue status workflow keeps these labels and the Status field of the project board in sync. It gives `todo` to an issue opened by a collaborator and `triage` to any other, and puts the issue on the board. Adding a status label moves the card and removes the previous label at once. Moving a card is picked up within five minutes, by a run that compares both sides and keeps the most recent change, and a card moved to Done closes its issue. Accepting an issue from triage means giving it `todo`, or moving its card to Todo. The workflow writes to the board with `PROJECT_TOKEN`, a classic token with the `project` scope stored as a secret of the repository. A closed issue shows up under Done, unless it was closed as not planned or carries `duplicate`, `invalid` or `wontfix`. Sub-issues are listed under their parent.
