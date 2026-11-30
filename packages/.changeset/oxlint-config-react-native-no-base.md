---
'@brutalway/oxlint-config-react-native': minor
---

`reactNativeConfig` is built on the new versions of the configs it extends, which no longer include the TypeScript base. List `typescriptConfig()` from `@brutalway/oxlint-config-typescript`, which now takes a rigor level, before it in `extends`. `@brutalway/oxlint-config-typescript` becomes a peer dependency (`^0.11.0`).
