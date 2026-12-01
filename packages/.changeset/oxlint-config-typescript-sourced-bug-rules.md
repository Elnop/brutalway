---
'@brutalway/oxlint-config-typescript': minor
---

The base config rejects the syntax that has a sourced reason to be forbidden, at every level: `==`, `var`, a `let` never reassigned, `eval`, `with`, a `case` that falls through, an assignment in a condition, a chained assignment, a thrown literal, `for...in` and TypeScript namespaces.
