---
'create-brutal': patch
---

The `deps` script of a generated project lists `src` and `test` as directories: it drops `test` when the project has no `test/` folder (no unit tests, no e2e tests), and the shadcn stack adds `third-party`.
