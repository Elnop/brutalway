# Layout

```
src/
  app/              the app layer: the Expo Router routes, which compose the features
  features/         one folder per feature, never imported by another feature
  domains/          one folder per domain: members around a private shared/
  shared/features/  one folder per shared feature, the code several features use
test/
  unit/             the unit and component tests, at the path of their source
  integration/      the tests of a source with its direct imports, at its path
  support/          the helpers several tests share, and mocks/ for the doubles
```

Each layer only imports the layers below it. A feature and a shared feature never have the same name.

`src/app/` is the top layer, and the folder Expo Router reads its routes from by default: `_layout.tsx` loads the fonts and wraps every screen in the i18n provider, `index.tsx` is the first screen. They are the orchestrators of the app and only lay out the features: they import nothing but features, so the frame of the page and the themed stack come from `src/features/page-layout/`. Expo Router turns every file of `src/app/` into a route, so it holds no other code: the i18n setup (`src/createI18n.ts`, `src/I18nProvider.tsx`) sits at the root of `src/`. The messages are data, in a `locales/<language>/` folder inside the feature that owns them, and in `src/app/locales/` for the text of the app (a JSON file is not a route).

The `shared/features/` folder of `src/` holds one folder per shared feature, named after its concept, and no file at its root. Each file of a shared feature has two consumers at least, features or entry points, or is imported by a file of its shared feature that has them. The files of a shared feature import each other into one group: two groups that never import each other make two shared features. A shared feature never imports another shared feature.

A feature or a shared feature that grows holds sub-features in `features/<y>/` and the shared features they have in common in `shared/features/<y>/`, next to its kind folders. Each of them can do the same, down to ten levels. check-tree rejects any other folder name there.

The todo example is the domain `src/domains/todos/`. Its shared feature `src/domains/todos/shared/features/todos/` holds the tasks and the current filter, and its members `src/domains/todos/features/todo-list/` (add, check, rename, delete, filter, with the sub-feature `src/domains/todos/features/todo-list/features/todo-editor/` for renaming a task) and `src/domains/todos/features/todo-stats/` (counters, clear done) both use it without knowing each other. They share it with nobody else, so they are a domain: its `shared/` is private, only its members import it, and `src/app/` reaches the members only, through their orchestrators. What `src/app/` or another feature needs from a domain is not re-exported by a member: it becomes a shared feature of the `shared/features/` folder of `src/`.

`src/shared/features/theme/` holds the theme (`ThemeConfig.ts`), used by every feature. The `Button` of the todo example is in the shared feature `src/domains/todos/shared/features/button/`, since only its members use it.

Components are orchestrators (`XContainer`, `XLayout`, `XPage`), which read stores, or presenters (everything else), which only get props.

One file of a kind stays at the root of its folder. From two on, they move into `components/`, `hooks/`, `types/`, `configs/`, `stores/` or `lib/`.

`test/unit/` and `test/integration/` mirror `src/`: a test sits at the path of its source, `x.ts` or `X.tsx` being tested by `x.test.ts` or `X.test.tsx`. A source needs no test, but a test needs its source at that path, so moving a source means moving its test: `npx check-tree src --fix` does it.

Code that differs on the web goes in a platform variant next to its base: Metro picks `useScreenTitle.web.ts` in place of `useScreenTitle.ts` on the web, and nothing imports the variant. Write a variant when the two versions import different modules, so that the native build never bundles a web-only package, and keep `Platform.select` for a value that changes. A variant (`.web`, `.ios`, `.android`, `.native`) has the kind of its base and counts as one file with it, whether the base exists or not.

## Words

A feature is a folder of the `features/` folder of `src/`, named after what it does. A domain is a folder of the `domains/` folder of `src/` that groups features, its members, around a `shared/` that only the domain imports: a member is a feature for every rule, and a domain holds no code of its own. A sub-feature is a feature inside a feature or a shared feature, in its `features/` folder. A shared feature is a folder of a `shared/`, named after its concept: the `shared/features/<x>/` folder of `src/` holds code several features use, and the `shared/` of a feature holds code several of its sub-features use. A kind folder (`lib/`, `types/`, `configs/`...) gathers the files of one kind once there are two of them. A consumer of a shared feature is a feature, a sub-feature or another shared feature that imports it. A test is never a consumer, since it lives in `test/`. An entry point is a file a tool loads rather than another file of `src/`: the route files of `src/app/`. The [brutalway glossary](https://github.com/Elnop/brutalway/blob/main/docs/reference/glossary.md) defines every term the checks print.
