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

Run it in `npm run check`. It reads every `package.json` that git tracks or would commit, at any depth, and skips the ones under `node_modules/`. Each dependency that is not exact gets a line, and a `package.json` that is not valid JSON is reported too:

```
packages/a/package.json pins react to "^19.0.0": use an exact version like 1.2.3
```

Outside a git repository it fails with a message saying so.

## Options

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

The `package` template sets `["devDependencies"]`, since a published library lets its users pick the versions of its `dependencies`.

A key of the wrong shape stops the run with a message naming the file.

## Exit code

`0` when every checked dependency is exact, `1` when a dependency is not, a `package.json` is not valid JSON, the settings are invalid, or the folder is not a git repository.
