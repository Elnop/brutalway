---
'@brutalway/oxlint-config-tanstack-query': minor
---

BREAKING: the exported entry `tanstackQueryConfig` is now `tanstackQueryPreset`, in `src/tanstackQueryPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.
