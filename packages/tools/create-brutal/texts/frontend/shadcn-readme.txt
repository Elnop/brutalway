## UI primitives

The buttons, fields, checkboxes and cards come from [shadcn/ui](https://ui.shadcn.com). The shadcn CLI copied their files into `third-party/shadcn/`, and they stay as the registry wrote them, so `npx shadcn add <name> --overwrite` can replace them at any time. The code in `src/` imports them through `@third-party/shadcn/`.

To add one, run `npx shadcn add <name>` (`dialog`, `select`, `tabs`...), then check `package.json`: the CLI sometimes misses a package the file imports, and sometimes installs one no file imports (`date-fns` with `calendar`). knip reports both. A primitive with an animation (`dialog`, `dropdown-menu`, `sheet`...) also needs `npm install -E tw-animate-css` and `@import 'tw-animate-css';` in `src/app/globals.css`, which the CLI does not write since the project owns that file.

To change how a primitive looks, leave its file alone. shadcn's colors are mapped onto the project's under `@theme inline` in `src/app/globals.css`, where the tokens also make every border thick, every corner square and every shadow hard. Beyond that, add a rule on the primitive's `data-slot` in the same file, pass a class from the component that uses it, or write a component in a shared feature that wraps it. The `dark:` classes of the primitives only apply under a `.dark` class (`@custom-variant dark` in `src/app/globals.css`), which the app never sets, so the primitives do not change when the system turns dark: the theme comes from the tokens.

