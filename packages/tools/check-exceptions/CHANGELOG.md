# @brutalway/check-exceptions

## 0.3.2

### Patch Changes

- 1863e84: The bundled message texts move from `messages.json` at the package root into `src/`, so the published files list only `dist`.

## 0.3.1

### Patch Changes

- 460bb1f: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.3.0

### Minor Changes

- 64993de: check-exceptions counts the known violations of check-repo and check-doc-links and their ignore lists, and no longer counts `.alint-baseline.json`; a project moving off alint deletes that file and any `alint ...` entry of `newRules`.

## 0.2.2

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.

## 0.2.1

### Patch Changes

- 754da96: A rule at 0 at the fork point counts as new, so `newRules` lets a first `.gitleaksignore`, a first `ignore` of `.jscpd.json` or a first ignore list of `knip.json` land. These keys always exist with 0 when the file is absent, and `newRules` was never read for them.

## 0.2.0

### Minor Changes

- db3ea44: check-exceptions counts `.alint-baseline.json`, which `alint baseline` writes: per rule, the sum of the counts of its entries, under the key `alint <rule>`.
- c1caf4d: check-exceptions counts `oxlint-suppressions.json`, which `oxlint --suppress-all` writes: per rule, the sum of the counts of each file, under the key `oxlint-suppressions <rule>`.

## 0.1.0

### Minor Changes

- c23bc1b: New package: `check-exceptions` fails when a list of exceptions grew since the commit the branch started from. It counts per rule the known violations of check-tree, the dependency-cruiser baseline, the ignore lists of knip and jscpd, the fingerprints of `.gitleaksignore` and the disable directives in the code, `gitleaks:allow` included, and `newRules` in `package.json` lets a new rule land with the violations it found.
