---
'@brutalway/dependency-cruiser-config': patch
---

A value kind (`xConfig.ts`, `xTypes.ts`, `xKeys.ts`, `xError.ts`) may import `.md` files like `.json` ones, and a hook (a file named `use` followed by an uppercase letter, such as `useTabKeys.ts`) is no longer taken for a value kind.
