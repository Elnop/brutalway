---
'template-fastify': minor
---

The todo example is the domain `src/domains/todos/`, with `todo-list` and `todo-stats` as members and its shared feature in `shared/features/todos/` of the domain. The environment reader moves to `src/shared/features/env/`. The template pins `@brutalway/check-tree` 0.19.0 and `@brutalway/dependency-cruiser-config` 0.15.0, whose layout names `shared/features/` and `domains/`.
