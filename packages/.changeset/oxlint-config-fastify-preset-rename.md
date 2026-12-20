---
'@brutalway/oxlint-config-fastify': minor
---

BREAKING: the exported entry `fastifyConfig` is now `fastifyPreset`, in `src/fastifyPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.
