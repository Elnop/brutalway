The example comes in English and French. The buttons in the header switch between them through `src/features/language-switch/LanguageSwitchContainer.tsx`, the languages are listed in `src/features/language-switch/LanguagesConfig.ts`, and `src/features/language-switch/languageStorage.ts` starts from the language saved in `localStorage`, or else the first one of the browser that the project has, and keeps `<html lang>` and the title of the page in line with it.

## Add a language

To add a language, add it to `src/features/language-switch/LanguagesConfig.ts`, add a `locales/<language>/` folder next to each `locales/en/`, import its files in `src/app/createI18n.ts` and list it under `locales` in `i18next.config.ts`.