---
'@brutalway/oxlint-config-node': minor
---

`nodeConfig` no longer includes the TypeScript base. List `typescriptConfig()` from `@brutalway/oxlint-config-typescript`, which now takes a rigor level, before it in `extends`: `extends: [typescriptConfig(), nodeConfig]`. `@brutalway/oxlint-config-typescript` becomes a peer dependency (`^0.11.0`).
