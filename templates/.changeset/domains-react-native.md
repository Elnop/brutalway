---
'template-react-native': minor
---

The todo example is the domain `src/domains/todos/`, with `todo-list` and `todo-stats` as members and its shared feature in `shared/features/todos/` of the domain. The theme moves to `src/shared/features/theme/`. `Button.tsx` and `ThemeTypes.ts` move to `src/domains/todos/shared/features/button/`, and with the example and `i18n` `en-fr` they live in `src/shared/features/theme/`. `i18next.config.ts` finds a namespace folder in the `features/` folder of a domain. The template pins `@brutalway/check-tree` 0.19.0 and `@brutalway/dependency-cruiser-config` 0.15.0, whose layout names `shared/features/` and `domains/`, and already pins `@brutalway/oxlint-config-typescript` 0.12.5, which leaves import and re-export lines out of the width limit.
