# Upgrade brutalway

A new version of a `@brutalway/*` package can add a rule, change a default or change a message. A new version of a template can move files, add a check or change a config. This guide covers both.

## After bumping a package

The templates pin every dependency to an exact version, so a bump is a change to `package.json` you make on purpose, in a pull request of its own:

1. Read what changed: each package has a GitHub release, such as [`@brutalway/check-tree@0.13.0`](https://github.com/Elnop/brutalway/releases/tag/%40brutalway%2Fcheck-tree%400.13.0), with the text of its changesets. A release that adds a rule or changes a default says so, and says what to do in a project.
2. Run `npm run check`.
3. For each new error, fix the code, or record it as an exception if the fix is a refactor of its own. A rule that did not exist on the main branch starts at 0 for check-exceptions: write the number of violations under `newRules` in `package.json` in that pull request, and delete the entry once it is merged into the main branch, as the [check-exceptions README](../../packages/tools/check-exceptions/README.md) says.
4. When a release changes the format of an exception list, rewrite the list with the new version of the tool. check-tree 0.13.0 did so for `.check-tree-known-violations.json`: run `npx check-tree src --write-known-violations` once, check in the diff that no entry was added and no count raised, and commit it. check-tree 0.14.0 fails on a count higher than the current one: run `npx check-tree src --shrink-known-violations` once and commit the diff.

Bump the packages one at a time when you can: a pull request that bumps one package and fixes what it reports is easy to review, ten bumps at once are not.

When a new rule rejects code you think is right, do not disable it in silence. Open an issue with the package, its version, the smallest code that shows it and the message.

## check-tree 0.19.0 and dependency-cruiser-config 0.15.0: shared/features

Both packages bring explicit domains and a breaking move: a shared feature lives in `shared/features/<x>/` at every level, so `src/shared/<x>/` becomes `src/shared/features/<x>/`, and so does the `shared/<x>/` of a feature. Bump the two together, then:

1. Move each shared feature with the loop of [Move the shared features into shared/features](move-to-the-layout.md#move-the-shared-features-into-sharedfeatures), in `src/shared/` and in the `shared/` of every feature, and move `test/unit/` the same way.
2. Fix the imports: with aliases, only the files that import a moved file change.
3. Rewrite the paths of `.check-tree-known-violations.json` and the globs of `.jscpd.json` and `knip.json` that name a moved folder, and update the baseline of dependency-cruiser the same way. Check in the diff that no entry was added and no count raised.
4. Run `npm run check`. The new rules, `sub-feature-only-from-parent`, `domain-shared-private` and `domain-shared-not-to-features`, start at 0 for check-exceptions: a project that already imports sub-features from `src/app/` fixes them, or turns the parent into a domain.

In a project made with `npm create brutal`, `npx create-brutal@latest update` does the moves. If it warns that `devDependencies.@brutalway/check-tree` or `devDependencies.@brutalway/dependency-cruiser-config` kept the project's value, because you changed the pins by hand, set them to 0.19.0 and 0.15.0 or later before `npm install`.

## dependency-cruiser-config 0.16.0: feature-shared-private

`feature-shared-private` reports an import of the `shared/` of a feature, of a sub-feature, of a member or of a shared feature from outside that feature or shared feature. Its sub-features and its test mirror (`test/unit/<same path>/`) may import it. Until 0.15.0 only the `shared/` of a domain was checked, so `src/app/` or another feature could reach `src/features/f/shared/features/s/`. The rule starts at 0 for check-exceptions: fix the violations, or record the count under `newRules` if the fix is a refactor of its own, as step 3 above says.

For an import from `src/app/`, import the feature itself (its orchestrator), never its `shared/`: moving the shared feature up to `src/shared/features/` would break `app-only-to-features`. For an import between features, either move the importer inside the feature that owns the `shared/`, or move the shared feature up to the `shared/features/` where both the importer and the feature reach it, then update the imports and `test/unit/` the same way.

## Moving off alint

`@brutalway/alint-config` and `@asamarts/alint` are gone: [`check-repo`](../../packages/tools/check-repo) checks the pinned versions and the allowed subfolders, [`check-doc-links`](../../packages/tools/check-doc-links) the links, anchors and cited paths of the docs, and check-tree the content of kind folders (`kind-folder-content`). In a project made with `npm create brutal`, `npx create-brutal@latest update` brings the new configuration, and an existing `.alint-baseline.json` still has to be replaced with steps 3 and 4. For any other project:

1. Install `@brutalway/check-repo` and a `@brutalway/check-doc-links` that has `docLinks.pathPrefixes` (0.3.0 or later), and set `"repo": "check-repo"` in the scripts.
2. Move the `prefixes` of the `doc-paths-resolve` rule into `docLinks.pathPrefixes` in `package.json`, and the rules that allowed the shadcn subfolders into `check-repo.allowedSubfolders` (`{ "third-party": ["shadcn"] }`). A published library sets `check-repo.dependencyTypes` to `["devDependencies"]`.
3. Regenerate the exceptions with `npx check-repo --write-known-violations`, `npx check-doc-links --write-known-violations` and `npx check-tree src --write-known-violations`, which writes `.check-repo-known-violations.json`, `.check-doc-links-known-violations.json` and `.check-tree-known-violations.json`. Check in the diff that nothing grew more than the alint baseline held. Permanent exceptions go under `check-repo.ignore`, `docLinks.ignore` and `docLinks.ignoreTargets`: check-exceptions counts them.

   The keys `check-repo <rule>`, `check-doc-links <rule>` and `check-tree kind-folder-content` are absent from the main branch, so check-exceptions fails on the migration branch until you write the counts it prints under `check-exceptions.newRules` in `package.json`:

   ```json
   "check-exceptions": { "newRules": { "check-repo exact-version": 3, "check-doc-links broken-link": 2 } }
   ```
4. Delete `.alint.yml` and `.alint-baseline.json`, and any `alint ...` entry of `check-exceptions.newRules`.
5. Remove `@asamarts/alint` and `@brutalway/alint-config` from the dependencies, and the `@asamarts/alint` entry of `allowScripts`.
6. Run `npm run check`.

## Take the changes of a template

This section is for a project made with `npm create brutal`. A project that installed the packages by hand only has the bumps above.

A project made with `npm create brutal` does not follow its template on its own: once created, the code is yours. create-brutal records the version that made the project and the answers given in `.brutalway.json`, and merges what changed since then:

```sh
npx create-brutal@latest update
```

It refuses to run on a working tree with changes. It generates the project as the recorded version made it and as the current version makes it, with the same answers, and merges the difference into your working tree with git, the way `git cherry-pick` does. What you changed and the template did not stays as it is, and a file the template renamed keeps your edits. Where both sides changed the same lines, the file holds conflict markers to resolve. A file you deleted and the template changed shows up as `deleted by us` in `git status`: keep it deleted with `git rm` or take it back with `git add`.

`package.json` is merged key by key: a script or a dependency the template changed and you did not takes the template's value, and when both sides changed the same key the command keeps yours and names it. The lockfile is left alone: run `npm install` afterwards. Then run `npm run check`, fix what the new checks report, and commit.

From create-brutal 0.17.0, the `check` script of a template is `brutal-check`, which runs one script per check. If you had added your own checks to the old `check` line, `update` keeps your line and names it: set it to `brutal-check` followed by your checks, such as `"check": "brutal-check && npm run lint:sql"`. A release that adds a check then adds a script and bumps `@brutalway/check`, which merge without a conflict.

- `--to <version>` targets another version than the one running the command.
- `--set <option>=<value>` changes an answer during the update, to turn an option on or off later: `--set e2e=false`.
- `npx create-brutal@latest check` exits with 1 when the current version would change the project, for a scheduled CI job.

The `brutal-skills` Claude Code plugin has a skill that runs the update, resolves the conflicts with you and brings `npm run check` back to where it was. Install it with `/plugin install brutal-skills --marketplace Elnop/brutalway`, then run `/brutal-skills:brutalway-update`.

### A project made before .brutalway.json

create-brutal writes `.brutalway.json` since 0.16.0. For an older project, give the version and the stack that made it, and the options that differ from the defaults of that version:

```sh
npx create-brutal@latest update --from 0.14.0 --stack fastify --set swagger=false
```

To find the version, take the date of the first commit (`git log --reverse --format=%ad | head -1`) and the last `create-brutal` release before it on the [releases page](https://github.com/Elnop/brutalway/releases). The command regenerates that version first and prints how many of its files are unchanged in the project. It refuses when fewer than half of them exist, which means the version, the stack or the options are wrong.

## For maintainers

A changeset that adds a rule, makes a rule stricter or changes a default says so in its first sentence, and says what a project does about it: fix the code, run a command, or add an entry under `newRules`. The release notes are built from these texts, so they are the only place a project learns about the change. [CONTRIBUTING.md](../../CONTRIBUTING.md#release) has the rest of the release process.
