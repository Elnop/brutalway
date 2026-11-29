---
'create-brutal': patch
---

The long texts of the stacks (documentation paragraphs and file snippets that the generator inserts) live in `texts/<stack>/*.txt`, which the package ships and reads at run time. The projects it generates do not change. `scripts/runMatrix.ts` and the long messages of `update` and `readState` follow the 100-column width.
