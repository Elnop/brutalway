---
'template-vite': minor
'template-next': minor
'template-fastify': minor
'template-package': minor
'template-react-native': minor
---

The `repo` step runs check-repo, and doc links, anchors and cited paths are checked by check-doc-links (`docLinks.pathPrefixes`); alint is gone, so `npm ci` no longer downloads a binary. An existing project: run `npx create-brutal@latest update`, then see [Upgrade brutalway](https://github.com/Elnop/brutalway/blob/main/docs/guides/upgrade.md).
