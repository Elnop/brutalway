# @brutalway/check-repo

`check-repo` fails when a dependency of a `package.json` is not pinned to an exact version: `^1.2.3`, `~1.0.0`, `1.2`, `workspace:*` and `1.2.3-beta.1` are reported, `1.2.3` is not.

## Install

```sh
npm install --save-dev @brutalway/check-repo
```

## Usage

```sh
check-repo
```

Run it in `npm run check`. It reads every `package.json` that git tracks or would commit, at any depth, and skips the ones under `node_modules/`. When the folder is not a git repository, it reads every file outside `node_modules/` and `.git/` instead. Each dependency that is not exact gets a line, and a `package.json` that is not valid JSON is reported too:

```
packages/a/package.json pins react to "^19.0.0": use an exact version like 1.2.3
```

A tracked file that was deleted from the disk without `git rm` is skipped.

### Known violations

On a project that does not follow the rules yet, the first run prints a lot. Write the current violations to `.check-repo-known-violations.json` and commit it:

```sh
npx check-repo --write-known-violations
```

check-repo then skips the violations listed in that file, which it reads from the current folder. Each entry names the rule, the path and, when the rule counts, how many violations it covers:

```json
[
  { "rule": "exact-version", "path": "packages/a/package.json", "count": 2 },
  { "rule": "not-an-allowed-subfolder", "path": "third-party/foo" }
]
```

An entry stays known while the same rule fires on the same path with a count no higher than the one written. A third unpinned dependency in `packages/a/package.json` reports all three lines. check-repo also fails on an entry whose rule no longer fires on its path, and on a count higher than the current one, such as 2 written when 1 is left: the list has to follow each fix.

After a fix, `--shrink-known-violations` updates the file: it deletes the entries that no longer happen and lowers the counts that went down, then runs the check. It never adds an entry or raises a count, so a new violation is still reported and the list can only get shorter.

```sh
npx check-repo --shrink-known-violations
```

The rules are `exact-version` (the path is the `package.json`, the count its unpinned dependencies), `invalid-manifest`, `loose-file` and `not-an-allowed-subfolder` (the path is the file or the folder). `--write-known-violations` and `--shrink-known-violations` cannot be used together.

### Ignore

`ignore` holds the permanent, deliberate exceptions to the exact-version rule, where a known violation is a debt to pay off:

```json
{
  "check-repo": {
    "ignore": [
      { "path": "templates/app/package.json" },
      { "path": "package.json", "dependency": "left-pad" }
    ]
  }
}
```

An entry with only a `path` skips every dependency of that `package.json`; with a `dependency` it skips that one name, and the count and the message follow the remaining ones. The path is relative to the project root. An entry without a `path` is rejected as a wrong shape.

An exception that hides a convention a framework imposes means the rule is wrong: change the rule or the settings rather than ignoring the framework.

## Reference

### Options

The `check-repo` key of the `package.json` in the folder it runs in:

```json
{
  "check-repo": {
    "dependencyTypes": ["devDependencies"]
  }
}
```

| Key | Default | What it does |
|---|---|---|
| `dependencyTypes` | `["dependencies", "devDependencies"]` | the sections of each `package.json` that must hold exact versions; `peerDependencies` and `optionalDependencies` hold ranges by design, so they are left out |
| `allowedSubfolders` | `{}` | maps a folder, relative to the project root, to the only subfolders it may hold |
| `ignore` | `[]` | permanent, deliberate exceptions to the exact-version rule: a list of `{ "path", "dependency" }` entries |

The `package` template sets `["devDependencies"]`, since a published library lets its users pick the versions of its `dependencies`.

A key of the wrong shape stops the run with a message naming the file.

Flags:

| Flag | What it does |
|---|---|
| `--write-known-violations` | writes the current violations to `.check-repo-known-violations.json` |
| `--shrink-known-violations` | removes the fixed entries of that file and lowers its counts, then runs the check |

### Allowed subfolders

```json
{
  "check-repo": {
    "allowedSubfolders": { "third-party": ["shadcn"] }
  }
}
```

`third-party/` may then hold `shadcn/` at any depth and nothing else: a file directly in `third-party/` and a folder such as `third-party/other/` are reported. The folder key is relative to the project root, without a leading `./` or a trailing slash, and a key written otherwise is rejected as a wrong shape. It is anchored at the root, so `src/third-party/` is not affected. The files checked are the ones git would commit, or every file outside `node_modules/` and `.git/` when the folder is not a git repository.

```
third-party/other is not an allowed subfolder of third-party/, which only holds shadcn: rename it, remove it or move it into one of them
```

### Exit code

`0` when every checked dependency is exact, `1` when a dependency is not, a `package.json` is not valid JSON, a folder holds a subfolder it does not allow (known violations left out), the settings or the known violations file are invalid.

## Why

check-repo replaces the exact-dependency-versions and third-party allowlist rules of alint, which was poorly maintained and whose postinstall broke `npm ci` ([#156](https://github.com/Elnop/brutalway/issues/156)). An exact version makes an install reproducible, and lets renovate drive every bump as a reviewed change instead of a range that moves on its own. `allowedSubfolders` keeps vendored code, such as shadcn under `third-party/`, in the folders the project declares.
