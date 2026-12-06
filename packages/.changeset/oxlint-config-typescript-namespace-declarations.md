---
'@brutalway/oxlint-config-typescript': patch
---

`typescript/no-namespace` allows type-only declarations, such as `declare global { namespace NodeJS { ... } }` for environment variables; namespaces that emit code stay forbidden.
