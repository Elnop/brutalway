# Tabs

brutalway indents with tabs. Prettier does the formatting (`useTabs: true` and `tabWidth: 2` in `@brutalway/prettier-config`), and the templates ship an `.editorconfig` so editors do the same. Markdown and YAML stay in spaces: YAML forbids tabs, and Markdown renders an indented line as a code block.

## Why: each reader sets the width

With tabs, the width of an indentation is a setting of the reader's editor, not a fact of the file. A developer with low vision who reads at a large font size can drop it to one column. A developer who needs strong visual nesting can raise it to eight. Neither changes a byte of the repository. With spaces, everyone reads the width the author chose.

The argument is known from a [2019 r/javascript post](https://lr.eu.psf.lt/r/javascript/duplicates/c8drjo) about two visually impaired coworkers, [the Python discussion it started](https://discuss.python.org/t/the-spectrum-of-visually-impaired-and-tabs-vs-spaces/2916), and [Prettier #7475](https://lightrun.com/answers/prettier-prettier-changeusetabs-totrue-bydefault), opened in 2020 to make `useTabs` the default and still not done. [prettier-config-a11y](https://awesome.ecosyste.ms/projects/github.com%2Fnickserv%2Fprettier-config-a11y) exists for this reason only.

## One character, one level

A tab means "one level deeper" and nothing else. The depth of a line is the number of tabs it starts with, so a tool or a reader never has to divide a count of spaces by the width in use. Diffs and files are a little smaller, which is a minor point.

## Alignment survives any width

Prettier indents with tabs and aligns with spaces after them, where alignment is needed (a continued ternary or a wrapped binary expression, for example). The tabs carry the level and the spaces carry the alignment, so nothing lines up wrong when a reader changes the width.

## The line width counts a tab as 2 columns

Prettier wraps at `printWidth: 100` and counts a tab as `tabWidth` columns, 2. `line-width/max-len` of `@brutalway/oxlint-config-typescript` counts a tab the same way, 2 columns by default, so the formatter and the check measure a line identically. A project that sets another `tabWidth` in Prettier passes the same value to the rule, which keeps the exemption for import lines:

```ts
extends: [typescriptPreset('brutal', { tabWidth: 4 })],
```

The option is described in the [README of the package](../../packages/configs/oxlint-config-typescript/README.md).

## Objections and answers

- **A site shows tabs at 8 columns.** GitHub and most editors honour `.editorconfig`, and every template ships one with `tab_width = 2`. A site that ignores it shows deeper code, which stays correct and readable. Spaces would fix one width for every reader, which is the problem tabs solve.
- **An existing project has to be reformatted.** It is a one-time change: `prettier --write .` in one commit, listed in `.git-blame-ignore-revs` so `git blame` skips it. [Upgrade brutalway](../guides/upgrade.md#indent-with-tabs-prettier-config-040-and-oxlint-config-typescript-0160) gives the steps.
- **Markdown and YAML use spaces.** Both are formatted by Prettier with spaces, and `.editorconfig` says so for `md`, `yml` and `yaml` files, so the editor does not insert a tab there.
