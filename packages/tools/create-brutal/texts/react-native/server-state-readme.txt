## API

The todos come from an API. `src/domains/todos/shared/features/todos/todosClient.ts` calls `/todos` and `/stats` on `EXPO_PUBLIC_API_URL`, `http://localhost:3000` when it is not set, and parses each response with `src/domains/todos/shared/features/todos/TodosSchemas.ts`. The queries of `src/domains/todos/features/todo-list/useTodoList.ts` and `src/domains/todos/features/todo-stats/useTodoStatsQuery.ts` cache the answers, and each change invalidates them through `src/domains/todos/shared/features/todos/todosKeys.ts`.

[template-fastify](https://github.com/Elnop/brutalway/tree/main/templates/fastify) serves these routes: start it, then the app. On an Android emulator or a USB phone, `adb reverse tcp:3000 tcp:3000` makes `localhost:3000` reach your machine. Elsewhere, set `EXPO_PUBLIC_API_URL` in `.env.local` to the address of your machine on the network. Expo writes the value into the bundle when Metro starts, so restart it after a change.

