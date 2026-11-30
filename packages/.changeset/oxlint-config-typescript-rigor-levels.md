---
'@brutalway/oxlint-config-typescript': minor
---

`typescriptConfig` is now a function that takes a rigor level, `'permissive'`, `'rigorous'` or `'brutal'` (the default, with the limits it had). The permissive level has no size limit, the rigorous level has the limits of a company codebase (50 lines per function, 300 per file, 120 columns). The line width belongs to the level, so `lineWidthConfig` and the `@brutalway/oxlint-config-typescript/line-width` export are removed. Call `typescriptConfig()` first in `extends`, before the configs of a framework, which will stop including it. A `xConfig.ts` file may now export one config factory named `xConfig`.
