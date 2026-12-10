# Starting your own package

1. Delete `src/domains/` and `src/shared/`, which hold the todo example, then empty the entry points at the root of `src/` and their tests.
2. Rename the entry points after your package, in `src/`, `package.json` and `tsdown.config.ts`, and write the end-to-end test of each one.
3. Add a feature per thing the package does, and a shared feature in the `shared/features/` folder of `src/` when two of them need the same code. Features that share code with each other and with nobody else go in a domain, in the `domains/` folder of `src/`, around its own `shared/features/`.
4. Run `npm run check` often. It tells you where each file goes as the package grows.
