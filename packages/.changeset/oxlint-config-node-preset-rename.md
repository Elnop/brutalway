---
'@brutalway/oxlint-config-node': minor
---

BREAKING: the exported entry `nodeConfig` is now `nodePreset`, in `src/nodePreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.
