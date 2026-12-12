---
'@brutalway/check-tree': patch
---

The `integration-bound` rule relaxes, so nothing that passed is reported now. A test of `test/integration/` may import at runtime any `*Store.ts` of the checked folder besides its entry and the entry's direct imports, to seed and read the state with `setState` and `getState`. A unit test keeps its limit: it uses the double of the store. The message of the rule names the stores among what is free.
