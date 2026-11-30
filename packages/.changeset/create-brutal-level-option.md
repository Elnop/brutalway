---
'create-brutal': minor
---

New `--level permissive|rigorous|brutal` option on every stack, `brutal` by default. It writes the rigor level in the `typescriptConfig()` call of `oxlint.config.ts` and the matching limits in `docs/reference/verifications.md`, and sets the default of `--i18n` (`none` for `permissive` and `rigorous`). The templates call `typescriptConfig()` from `@brutalway/oxlint-config-typescript` first in `extends`, and the line width is part of the level.
