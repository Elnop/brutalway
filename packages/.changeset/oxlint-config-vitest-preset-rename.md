---
'@brutalway/oxlint-config-vitest': minor
---

BREAKING: the exported entry `vitestConfig` is now `vitestPreset`, in `src/vitestPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.
