## API

The todos come from an API. `src/shared/todos/todosClient.ts` calls `/api/todos` and `/api/stats` and parses each response with `src/shared/todos/TodosSchemas.ts`, the queries of `src/features/todo-list/useTodoList.ts` and `src/features/todo-stats/useTodoStatsQuery.ts` cache the answers, and each change invalidates them through `src/shared/todos/todosKeys.ts`.

The API is a catch-all route handler of the project in `src/app/api/`, which hands each request to `src/features/todo-api/lib/todoApi.ts`. It keeps the todos in memory, one list per browser, so a restart of the server starts over. Replace `src/features/todo-api/` with your own storage, or point `src/shared/todos/todosClient.ts` to another API such as [template-fastify](https://github.com/Elnop/brutalway/tree/main/templates/fastify).

