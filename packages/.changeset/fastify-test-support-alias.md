---
'create-brutal': patch
---

A fastify project without the example or without unit tests no longer declares the `#test-support/*` entry in `imports`, which knip 6.50 reports as unused once `test/support/` is gone.
