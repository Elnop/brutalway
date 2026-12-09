---
'template-vite': minor
---

The todo example is the domain `src/domains/todos/`, with `todo-list` and `todo-stats` as members and its shared feature in `shared/features/todos/` of the domain. To keep import lines under 100 columns, `TitleError`, `TitleInput` and `useTitleForm` become `error/ErrorText`, `input/TextInput` and `form/useTitle` in `shared/features/` of `todo-list`, `TodoFilters`, `TodoItemActions` and `TodoItemCheck` become `FilterBar`, `Actions` and `ItemCheck`, and `TodoStatsContainer` becomes `StatsContainer`. `i18next.config.ts` finds a namespace folder in the `features/` folder of a domain. The template pins `@brutalway/check-tree` 0.19.0 and `@brutalway/dependency-cruiser-config` 0.15.0, whose layout names `shared/features/` and `domains/`.
