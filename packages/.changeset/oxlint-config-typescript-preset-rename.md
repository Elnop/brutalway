---
'@brutalway/oxlint-config-typescript': minor
---

BREAKING: the exported entry `typescriptConfig` is now `typescriptPreset`, in `src/typescriptPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.
