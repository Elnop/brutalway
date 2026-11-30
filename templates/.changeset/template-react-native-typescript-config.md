---
'template-react-native': minor
---

The lint config calls `typescriptConfig()` from `@brutalway/oxlint-config-typescript` first in `extends`, which now takes a rigor level (Brutal by default, the limits the template had). The line width, a part of Brutal, no longer comes from `lineWidthConfig`.
