# @brutalway/check-doc-links

## 0.3.4

### Patch Changes

- 1863e84: The bundled message texts move from `messages.json` at the package root into `src/`, so the published files list only `dist`.

## 0.3.3

### Patch Changes

- dc39f91: The message of a missing code path says that a path stating a convention is written as a pattern, such as `dir/*.ts`, which the check skips.

## 0.3.2

### Patch Changes

- 460bb1f: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.3.1

### Patch Changes

- e691630: The README intro lists the local checks (relative links, fragments, inline-code paths), which run offline; only remote links are skipped.

## 0.3.0

### Minor Changes

- fe98974: check-doc-links reports a relative link to a missing file, a fragment that matches no heading, and an inline-code path with a configured prefix that does not exist; a project fixes them, lists them with `--write-known-violations`, or adds `docLinks.pathPrefixes`/`ignoreTargets`. `--shrink-known-violations` removes the fixed entries and lowers the counts, and `--local` runs only these offline checks.

## 0.2.2

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.

## 0.2.1

### Patch Changes

- 11f6d20: A function takes 4 parameters at most (`max-params`) and declares 5 local variables at most (`function-size/max-variables`), as in the Norminette of 42. Each name bound by a destructuring counts, a nested function is counted on its own, and tests are exempt. A project with longer signatures or more locals starts failing. The packages are rewritten to fit, with no change in behavior.

## 0.2.0

### Minor Changes

- f82caae: New package: `check-doc-links` requests the `http` and `https` links of the Markdown files of the project and fails on a `404`, a `410` or a domain that does not exist. Other errors only warn, a link that answered is cached for 24 hours, and nothing is requested when the machine is offline. npm pages go through the registry, and the project's own packages and the files of its GitHub repository are checked without the network. Settings go under `docLinks` in `package.json`.

### Patch Changes

- 243d9d6: A `skip` list under `docLinks` in `package.json` is added to the default patterns: links to `localhost`, `127.0.0.1` and `example.com`, `.org`, `.net` stay skipped.
