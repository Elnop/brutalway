# @brutalway/check-secrets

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
