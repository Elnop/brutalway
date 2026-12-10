# Starting your own app

1. Delete `src/domains/todos/`, the `todoList` and `todoStats` namespaces (their JSON goes with their folders, and their lines in `createI18n.ts`) and their tests in `test/unit/`, and `test/e2e/todos.spec.ts`. `test/e2e/app.spec.ts` and `test/e2e/openApp.ts` work on any app whose first screen has an `h1`.
2. Write your first feature in a `features/<name>/` folder of `src/` and render it from `src/app/page.tsx`. A new route is a folder of `src/app/` with its own `page.tsx`.
3. Run `npm run check` often. The structure rules only make sense once there are a few files, so expect it to push you toward folders as the app grows.
