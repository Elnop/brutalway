---
'@brutalway/check-tree': minor
---

check-tree reports a file in a `styles/`, `types/` or `configs/` folder that is not of the kind the folder holds (`*.css` except `*.module.css`, `*Types.ts`, `*Config.ts` and `*Config.test.ts`), in `src/` and in `test/`; fix it, or list it with `--write-known-violations` or under `newRules` of check-exceptions. The new rule is `kind-folder-content`.
