# Starting your own API

1. Delete `src/domains/todos/`, which holds the todo example, and its entries in the list `appFeatures()` returns, in `src/app/appFeatures.ts`, with their imports.
2. Add a feature with its routes, service and queries, and a shared feature in the `shared/features/` folder of `src/` when two of them need the same code. Features that share code with each other and with nobody else go in a domain of the `domains/` folder of `src/`, around its own `shared/features/`. Add one entry to the list `appFeatures()` returns, in `src/app/appFeatures.ts`, which `src/app/buildApp.ts` registers in order.
3. Run `npm run check` often. It tells you where each file goes as the API grows.
