---
'template-vite': patch
'template-next': patch
'template-fastify': patch
'template-package': patch
'template-react-native': patch
---

`deps` scans `src` and `test` without walking `node_modules`, which could fail while check-secrets installs gitleaks.
