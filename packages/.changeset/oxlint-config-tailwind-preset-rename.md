---
'@brutalway/oxlint-config-tailwind': minor
---

BREAKING: the exported entry `tailwindConfig` is now `tailwindPreset`, in `src/tailwindPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.
