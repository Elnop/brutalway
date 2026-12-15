# @brutalway/prettier-config

Prettier config: single quotes, trailing commas everywhere, 100 columns, indentation with tabs. Everything else is Prettier's default.

## Install

```sh
npm install --save-dev @brutalway/prettier-config
```

In `package.json`:

```json
{
  "prettier": "@brutalway/prettier-config"
}
```

### Tailwind CSS

`@brutalway/prettier-config/tailwind` adds [prettier-plugin-tailwindcss](https://github.com/tailwindlabs/prettier-plugin-tailwindcss), so `prettier --check` fails on classes that are not in Tailwind's order.

```sh
npm install --save-dev @brutalway/prettier-config prettier-plugin-tailwindcss
```

```json
{
  "prettier": "@brutalway/prettier-config/tailwind"
}
```

## Options

| Option               | Value                                         |
| -------------------- | --------------------------------------------- |
| `singleQuote`        | `true`                                        |
| `trailingComma`      | `all`                                         |
| `printWidth`         | `100`                                         |
| `useTabs`            | `true`, `false` for `*.md`, `*.yml`, `*.yaml` |
| `tabWidth`           | `2`, the width `max-len` counts a tab for     |
| `plugins`            | `prettier-plugin-tailwindcss`, `tailwind` only |
| `tailwindStylesheet` | `./src/app/globals.css`, `tailwind` only       |

The Tailwind variant reads the theme from `src/app/globals.css`, relative to the `package.json`, so custom tokens like `bg-ink` are sorted with the built-in classes.

## Tabs

Code is indented with tabs, so each reader sets the width in their editor. `tabWidth` is 2, the same value `max-len` of `@brutalway/oxlint-config-typescript` counts a tab for. Markdown and YAML stay in spaces: YAML forbids tabs, and tabs change the meaning of Markdown lists and code blocks. Pair it with an `.editorconfig` that sets `indent_style = tab` and `tab_width = 2`.

## Why 100 columns

The Norminette of 42 caps a line at 80 columns. At 80, Prettier leaves long import paths, Tailwind classes and strings over the limit, since it does not cut them, and JSX takes many more lines. 100 is the closest width the templates fit today. A strict limit with no line over it is tracked in [#82](https://github.com/Elnop/brutalway/issues/82). The lint exempts import and re-export lines from the limit ([#186](https://github.com/Elnop/brutalway/issues/186)), since Prettier cannot wrap them; the 100-column wrap stays.
