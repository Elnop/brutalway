---
'@brutalway/dependency-cruiser-config': patch
---

Two rules of `layers.cjs` relax, so nothing that passed is reported now. `stores-in-their-folder` admits the double of a store at the exact mirror path under `test/support/mocks/` (the double keeps the path of its source), and still reports a double at a wrong path. `unit-test-own-source` reads the platform suffix of a test apart (`web`, `ios`, `android`, `native`), so `Banner.web.test.tsx` may import `Banner.tsx` and its variants like `Banner.test.tsx` does.
