---
'create-brutal': minor
---

The projects follow the new layout of the templates: the messages live in a `locales/<language>/` folder of the feature that owns them (`src/features/<feature>/locales/`, `src/app/locales/` for the app), the i18n setup sits in `src/app/` (at the root of `src/` on react-native), and `i18next.config.ts` names the folder of each namespace after its feature. The options that add French, remove i18n, the example, zustand, forms or server state edit these files and the docs to match.

`oxlint.config.ts` extends `lineWidthConfig`, so a line over 100 columns fails the lint. The Tailwind class lists of the examples become named utilities of `globals.css`, the language files of react-native move to `src/shared/`, and the `I18nProvider` test no longer needs the example title.

`npm run matrix` removes a project once its commands ran, failed or not, prints each failure at once and gives every run its own port for the end-to-end tests.
