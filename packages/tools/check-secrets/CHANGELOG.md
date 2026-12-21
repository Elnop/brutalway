# @brutalway/check-secrets

## 0.2.1

### Patch Changes

- 1863e84: The bundled message texts move from `messages.json` at the package root into `src/`, so the published files list only `dist`.

## 0.2.0

### Minor Changes

- bcac932: check-secrets keeps the gitleaks it downloads in the user cache folder (`$XDG_CACHE_HOME/brutalway/check-secrets/` or `~/.cache/brutalway/check-secrets/` on Linux, `~/Library/Caches/brutalway/check-secrets/` on macOS, `%LOCALAPPDATA%\brutalway\check-secrets\` on Windows), shared by all projects, instead of `node_modules/.cache/check-secrets/`. A tool that scans the project folder, like dependency-cruiser expanding `@(test)`, no longer hits the temporary folder of a download in progress and fails with ENOENT. Two projects downloading at once no longer fail each other. The old `node_modules` copy is no longer used: delete it if you want the space back.

## 0.1.3

### Patch Changes

- 460bb1f: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.1.2

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.

## 0.1.1

### Patch Changes

- 754da96: The README says that the change adding the first fingerprints to `.gitleaksignore` writes their number under `newRules` for check-exceptions.

## 0.1.0

### Minor Changes

- 0509717: New package: `check-secrets` fails when a file git would commit holds a secret. It runs gitleaks 8.30.1, downloaded from its GitHub release on the first run and checked against a pinned checksum, or the binary `GITLEAKS_BIN` points to.
