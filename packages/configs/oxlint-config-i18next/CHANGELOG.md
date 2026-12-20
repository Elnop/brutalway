# @brutalway/oxlint-config-i18next

## 0.5.0

### Minor Changes

- 7a3f5fc: BREAKING: the exported entry `i18nextConfig` is now `i18nextPreset`, in `src/i18nextPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.

## 0.4.3

### Patch Changes

- 4cd390d: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.4.2

### Patch Changes

- 48bfffc: The README example lists `typescriptConfig()` first in `extends`: the framework configs no longer include the TypeScript base.

## 0.4.1

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.

## 0.4.0

### Minor Changes

- bcea884: More visible text is reported. A project fixes what the lint reports by moving the text to `locales/en/` and rendering `t('key')`. The new cases are the `value` of an `<input type="submit">`, `button` or `reset`, `aria-placeholder`, `aria-roledescription` and `aria-valuetext` on native tags and on components, and a literal or a template literal given to `toast(...)`, `toast.<method>(...)`, `alert`, `confirm`, `prompt`, or assigned to `document.title`. Test files named `*.test.ts` are left alone, like `*.test.tsx`.

## 0.3.0

### Minor Changes

- 7b4e31b: `accessibilityLabel` and `accessibilityHint`, the texts React Native reads to screen readers, go through `t()` like `aria-label`.

## 0.2.0

### Minor Changes

- 583202b: Every vite project now goes through i18next, whatever its options: the presenters of each styling value call `t()`, and a project without the example keeps an `app` namespace with its title. With `forms`, the messages of `TodoDraftSchema` are keys listed in `TITLE_ERRORS`, translated by `useTitleForm`.

  `@brutalway/oxlint-config-i18next` is a new package that runs `no-literal-string` from `eslint-plugin-i18next` as an Oxlint JS plugin: visible text in JSX, in `aria-label`, `aria-description`, `placeholder`, `title` and `alt`, and in template literals is reported, while a string without letters (`42%`, `×`) is not.

### Patch Changes

- e0acd39: A literal `aria-description` on a native tag (`<div aria-description="Pet details" />`) is reported, as `i18next-attributes(no-restricted-syntax)`. eslint-plugin-i18next only checks its own list of attributes on native tags and skipped it. On a component the plugin still reports it, once.
- f1b60f3: `@brutalway/oxlint-config-typescript` reports a function whose cognitive complexity is above 15 with Sonar's own rule, `sonarjs/cognitive-complexity`. The whole `eslint-plugin-sonarjs` does not load under Oxlint with TypeScript 7, so a small plugin loads the file of that rule alone, from an exact version of the package.

  `@brutalway/oxlint-config-react` adds rules taken from bedrock: no array index as a `key`, `localStorage` and `sessionStorage` only in an `xStorage.ts` file, no `useX.tsx` hook file, no formatting (`toFixed`, `Intl`, `sort`, `filter`, `reduce`...) in a presenter, an orchestrator that calls at least one hook, and at most 6 props per component.

  `@brutalway/oxlint-config-i18next` leaves test files alone, since they pass literal props to what they render.

  New `coverage` option on vite, off by default, which needs component tests: `npm test` runs `vitest run --coverage` and fails under 90 % of presenters, pure functions, selectors and stores. With `i18n`, `LanguageSwitch.tsx` gets its component test, and `languagePreference.ts` becomes `languageStorage.ts`.
