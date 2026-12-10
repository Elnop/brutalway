import type { FileEdit } from '#src/shared/features/stack/StackTypes.ts';

export function i18nLocaleEdits(i18nConfig: string): FileEdit[] {
  return [
    {
      file: 'src/app/locales/en/app.json',
      after: '{\n',
      insert: '  "language": "Language",\n  "languages": { "en": "English", "fr": "Français" },\n',
    },
    {
      file: i18nConfig,
      replace: '    en: {',
      with: '    fr: FRENCH,\n    en: {',
    },
    {
      file: 'i18next.config.ts',
      replace: "locales: ['en'],",
      with: "locales: ['en', 'fr'],",
    },
  ];
}
