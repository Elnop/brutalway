---
'template-next': minor
'template-react-native': minor
'template-vite': minor
---

The messages move next to the code that owns them: `src/features/<feature>/locales/<language>/<namespace>.json`, and `src/app/locales/<language>/app.json` for the text of the app. `createI18n` sits in `src/app/` (at the root of `src/` on react-native, where Expo Router reads every `.ts` and `.tsx` of `src/app/` as a route), and `i18next.config.ts` fails on a namespace with no matching feature folder. The oxlint config extends `lineWidthConfig`: no line over 100 columns, no exception. The docs describe the new layout.
