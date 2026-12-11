---
'@brutalway/check-tree': patch
---

The README no longer says that `integration-bound` needs `parser: 'swc'`: it needs the `type-only` tag, which the default parser gives up to TypeScript 6 (check-tree forces `tsPreCompilationDeps: true`) and `parser: 'swc'` gives on TypeScript 7.
