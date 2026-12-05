---
'@brutalway/check-repo': minor
---

check-repo is a new checker: it fails when a dependency of a tracked `package.json` is not pinned to an exact version; it replaces `@brutalway/alint-config`'s `exact-dependency-versions`. It reads every `package.json` git tracks or would commit, and checks `dependencies` and `devDependencies`, or the `dependencyTypes` of its `check-repo` key.
