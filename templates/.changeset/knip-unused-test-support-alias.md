---
'template-vite': patch
'template-next': patch
'template-fastify': patch
'template-package': patch
'template-react-native': patch
---

knip 6.50, which reports an `imports` entry that nothing imports through: template-package no longer declares `#test-support/*` before it has a `test/support/` helper, and its docs say to add the entry with the first helper.
