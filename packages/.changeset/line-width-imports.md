---
'@brutalway/oxlint-config-typescript': patch
---

Exempt `import … from`, side-effect `import '…'` and `export … from` lines from `line-width/max-len`: the layout's paths make them long and Prettier cannot wrap a one-specifier import. Strings and code stay strict.
