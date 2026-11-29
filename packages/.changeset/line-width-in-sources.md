---
'@brutalway/agent-hook': patch
'@brutalway/check': patch
'@brutalway/check-doc-length': patch
'@brutalway/check-doc-links': patch
'@brutalway/check-doc-sources': patch
'@brutalway/check-exceptions': patch
'@brutalway/check-secrets': patch
'@brutalway/check-tree': patch
'@brutalway/dependency-cruiser-config': patch
'@brutalway/eslint-plugin-file-named-after-export': patch
'@brutalway/lint-utils': patch
'@brutalway/oxlint-config-fastify': patch
'@brutalway/oxlint-config-i18next': patch
'@brutalway/oxlint-config-next': patch
'@brutalway/oxlint-config-node': patch
'@brutalway/oxlint-config-react': patch
'@brutalway/oxlint-config-react-hook-form': patch
'@brutalway/oxlint-config-react-native': patch
'@brutalway/oxlint-config-shadcn': patch
'@brutalway/oxlint-config-tailwind': patch
'@brutalway/oxlint-config-tanstack-query': patch
'@brutalway/oxlint-config-typescript': patch
'@brutalway/oxlint-config-zustand': patch
'@brutalway/stylelint-config': patch
---

No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.
