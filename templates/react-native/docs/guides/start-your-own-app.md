# Starting your own app

1. Delete `src/domains/todos/`, the `todoList` and `todoStats` namespaces (their JSON goes with their folders, and their lines in `createI18n.ts`). Keep `src/shared/features/theme/ThemeConfig.ts`, and move `src/domains/todos/shared/features/button/Button.tsx` into a shared feature of `src/shared/features/` before the delete, if the look suits you.
2. Write your first feature in a `features/<name>/` folder of `src/` and render it from `src/app/index.tsx`. A new screen is a new file of `src/app/`, see [the Expo Router docs](https://docs.expo.dev/router/basics/core-concepts/).
3. Run `npm run check` often. The structure rules only make sense once there are a few files, so expect it to push you toward folders as the app grows.

Before the first build, check `name`, `slug`, `scheme`, `ios.bundleIdentifier` and `android.package` in `app.json`: the stores know an app by its identifier, and it cannot change once the app is published.
