---
'@brutalway/dependency-cruiser-config': minor
---

`test-support-no-src-runtime` lets the files of `test/support/builders/` import the runtime of `src/`, to build the inputs of a test from real pure code, such as a graph structure built with `buildStructure`. This relaxes a rule, so a project has nothing to fix: a double of `test/support/mocks/`, any other file of `test/support/` and the runner setup files (`jest.setup.ts`, `vitest.setup.ts`) keep the strict limit, and a builder still imports local files only from `src/` and `test/` (`test-imports-src-and-test-only`).
