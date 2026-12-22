---
'create-brutal': patch
---

Keep the `*Config.ts` files of the stacks as plain data: the texts they carry are `{{text:name}}` references that a function of `lib/` reads when the changes are built, so `dependency-cruiser-config` 0.18.6 reports no violation. The generated projects are unchanged.
