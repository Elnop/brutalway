## API

The todos come from an API. `src/domains/todos/shared/features/todos/todosClient.ts` calls `/api/todos` and `/api/stats` and parses each response with `src/domains/todos/shared/features/todos/TodosSchemas.ts`, the queries of `src/domains/todos/features/todo-list/useTodoList.ts` and `src/domains/todos/features/todo-stats/useTodoStatsQuery.ts` cache the answers, and each change invalidates them through `src/domains/todos/shared/features/todos/todosKeys.ts`.

Without `API_URL`, `devApi.ts` answers these routes from an in-memory list, in `npm run dev` and in the `vite preview` the e2e tests run against, with one list per browser. To use [template-fastify](https://github.com/Elnop/brutalway/tree/main/templates/fastify) instead, start it and run `API_URL=http://localhost:3000 npm run dev`: `/api` is then proxied to it. In production, serve the API under `/api` next to the built files.

