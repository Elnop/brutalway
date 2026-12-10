---
'create-brutal': patch
---

A project made without an example and without e2e tests no longer has a `test/` folder, so `npm run deps` no longer points depcruise at it and `npm run check` stops failing with "Can't open 'test'".
