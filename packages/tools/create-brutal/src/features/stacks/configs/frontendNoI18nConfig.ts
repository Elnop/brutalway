import type { StackChange } from '#src/shared/features/stack/StackTypes.ts';
import { readText } from '#src/features/stacks/lib/readText.ts';

const I18N_SETUP = 'src/{,app/}{I18nConfig.ts,createI18n.ts,I18nProvider.tsx}';
const I18N_ENTRY = 'i18next.config.ts';

export const FRONTEND_NO_I18N_LINT: StackChange[] = [
  {
    when: { i18n: 'none' },
    edits: [
      { file: 'oxlint.config.ts', dropLines: '@brutalway/oxlint-config-i18next' },
      { file: 'oxlint.config.ts', replace: ', i18nextConfig', with: '' },
    ],
    removeDependencies: ['@brutalway/oxlint-config-i18next'],
  },
];

export const FRONTEND_NO_TESTING_LINT: StackChange[] = [
  {
    when: { 'unit-tests': false },
    edits: [
      { file: 'oxlint.config.ts', dropLines: '@brutalway/oxlint-config-testing' },
      { file: 'oxlint.config.ts', replace: ', testingConfig', with: '' },
    ],
    removeDependencies: ['@brutalway/oxlint-config-testing'],
  },
];

export const FRONTEND_NO_I18N_LOOKS: StackChange[] = [
  { when: { i18n: 'none', example: true }, overlay: 'no-i18n' },
  { when: { i18n: 'none', example: false }, overlay: 'no-i18n-skeleton' },
  {
    when: { i18n: 'none', styling: 'css-modules', example: true },
    overlay: 'no-i18n-css-modules-example',
  },
  {
    when: { i18n: 'none', styling: 'css-modules', example: false },
    overlay: 'no-i18n-css-modules-skeleton',
  },
  {
    when: { i18n: 'none', styling: 'tailwind', example: true },
    overlay: 'no-i18n-tailwind-example',
  },
  {
    when: { i18n: 'none', styling: 'tailwind', example: false },
    overlay: 'no-i18n-tailwind-skeleton',
  },
  { when: { i18n: 'none', ui: 'shadcn', example: true }, overlay: 'no-i18n-shadcn-example' },
];

export const FRONTEND_NO_I18N_FORMS: StackChange[] = [
  {
    when: { i18n: 'none', forms: true, example: true },
    overlay: 'no-i18n-forms-example',
    edits: [
      {
        file: 'src/domains/todos/shared/features/todos/TodosConfig.ts',
        replace: "['blankTitle', 'longTitle']",
        with: "['The title is blank', 'The title is 200 characters at most']",
      },
    ],
  },
];

export const FRONTEND_NO_I18N: StackChange[] = [
  {
    when: { i18n: 'none' },
    remove: ['i18next.config.ts', 'src/app/locales', I18N_SETUP, 'docs/guides/translations.md'],
    removeScripts: ['messages'],
    removeDependencies: ['i18next', 'react-i18next', 'i18next-cli'],
    edits: [
      { file: 'package.json', replace: 'i18next-cli types --quiet && ', with: '', all: true },
      { file: 'package.json', replace: ' i18next.config.ts', with: '', all: true },
      { file: 'tsconfig.app.json', replace: ', "node_modules/.cache/i18next"', with: '' },
      { file: 'tsconfig.test.json', dropLines: '"node_modules/.cache/i18next"' },
      { file: 'tsconfig.test.json', replace: ',\n    "i18next.config.ts"', with: '' },
      {
        file: 'AGENTS.md',
        replace: readText('frontend/agents-md-replace-2.txt'),
        with: '- Visible text is written in English, in the components.',
      },
      { file: 'README.md', dropLines: '(docs/guides/translations.md)' },
      { file: 'docs/reference/verifications.md', dropLines: 'runs `i18next-cli types`' },
      {
        file: 'docs/reference/verifications.md',
        dropLines: 'The message only says "disallow literal string"',
      },
      { file: 'docs/reference/verifications.md', dropSection: '## Messages' },
    ],
  },
  {
    when: { i18n: 'none', example: true },
    remove: ['src/domains/*/features/*/locales'],
    edits: [
      {
        file: 'docs/guides/start-your-own-app.md',
        replace: readText('frontend/start-your-own-app-md-replace-2.txt'),
        with: '',
      },
    ],
  },
];

export const WEB_NO_I18N: StackChange[] = [
  {
    when: { i18n: 'none', styling: ['css', 'tailwind'] },
    edits: [{ file: 'package.json', replace: ' && i18next-cli types --quiet"', with: '"' }],
  },
  {
    when: { i18n: 'none' },
    remove: ['vitest.setup.ts'],
    removeKnipEntries: [I18N_ENTRY],
    edits: [
      { file: 'package.json', replace: ' vitest.setup.ts', with: '', all: true },
      { file: 'vitest.config.ts', dropLines: "setupFiles: ['vitest.setup.ts']" },
      { file: 'tsconfig.test.json', dropLines: '"vitest.setup.ts"' },
      { file: 'AGENTS.md', dropLines: '- `vitest.setup.ts` follows the rules of `test/support/`' },
      {
        file: 'docs/reference/verifications.md',
        replace: readText('frontend/verifications-md-replace-3.txt'),
        with: '',
      },
    ],
  },
];
