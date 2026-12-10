import { PLAIN_LAYOUT } from '#src/features/stacks/configs/reactNativeChangesConfig.ts';
import type { StackChange } from '#src/shared/features/stack/StackTypes.ts';
import { readText } from '#src/features/stacks/lib/readText.ts';

const LAYOUT = 'src/app/_layout.tsx';

const PLAIN_STACK = '  return <Stack screenOptions={STACK_SCREEN_OPTIONS} />;';

const I18N_SETUP_LINE = 'gives the tests an i18next instance built from npm';
const JEST_SETUP_AGENTS_LINE = '- `jest.setup.ts` follows the rules of `test/support/`';

export const NATIVE_NO_I18N_LAYOUT: StackChange[] = [
  {
    when: { i18n: 'none' },
    edits: [
      { file: LAYOUT, dropLines: '@/I18nProvider.tsx' },
      { file: LAYOUT, replace: `  return (\n${PLAIN_LAYOUT}\n  );`, with: PLAIN_STACK },
    ],
  },
];

export const NATIVE_NO_I18N_SERVER_STATE: StackChange[] = [
  {
    when: { 'server-state': true, i18n: 'none' },
    edits: [
      {
        file: LAYOUT,
        after: "import { STACK_SCREEN_OPTIONS } from '@/features/page-layout/StackConfig.ts';\n",
        insert: "import { QueryProvider } from '@/features/query-client/QueryProvider.tsx';\n",
      },
      {
        file: LAYOUT,
        replace: PLAIN_STACK,
        with: readText('native/with-32.txt'),
      },
    ],
  },
];

const WITHOUT_JEST_SETUP: StackChange = {
  when: {},
  remove: ['jest.setup.ts'],
  edits: [
    {
      file: 'package.json',
      replace: '    "setupFiles": [\n      "<rootDir>/jest.setup.ts"\n    ],\n',
      with: '',
    },
    { file: 'package.json', replace: ' jest.setup.ts', with: '' },
    { file: 'tsconfig.test.json', dropLines: '"jest.setup.ts"' },
    { file: 'docs/reference/verifications.md', dropLines: I18N_SETUP_LINE },
    { file: 'AGENTS.md', dropLines: JEST_SETUP_AGENTS_LINE },
  ],
};

export const NATIVE_NO_I18N: StackChange[] = [
  {
    when: { i18n: 'none' },
    removeKnipEntries: ['i18next.config.ts'],
    edits: [
      { file: 'package.json', replace: ' && i18next-cli types --quiet"', with: '"' },
      {
        file: 'docs/reference/layout.md',
        replace: '`_layout.tsx` loads the fonts and wraps every screen in the i18n provider,',
        with: '`_layout.tsx` loads the fonts,',
      },
      {
        file: 'docs/reference/layout.md',
        replace: readText('native/layout-md-replace.txt'),
        with: ', so it holds no other code.',
      },
      {
        file: 'docs/reference/verifications.md',
        replace: ', then the i18next config.',
        with: '.',
      },
    ],
  },
  {
    when: { i18n: 'none', example: true, 'server-state': false },
    edits: [
      {
        file: 'jest.setup.ts',
        replace: readText('native/jest-setup-ts-replace.txt'),
        with: '',
      },
      {
        file: 'jest.setup.ts',
        replace:
          '\nconst i18n = createInstance(I18N_OPTIONS);\nvoid i18n.init();\nsetI18n(i18n);\n',
        with: '',
      },
      {
        file: 'docs/reference/verifications.md',
        replace: readText('native/jest-setup-doc-replace.txt'),
        with: 'swaps',
      },
      {
        file: 'docs/reference/verifications.md',
        replace: ' It cannot import `createI18n`, which is runtime code of `src/`.',
        with: '',
      },
      {
        file: 'AGENTS.md',
        replace: readText('native/agents-jest-setup-replace.txt'),
        with: 'It mocks AsyncStorage',
      },
    ],
  },
  { ...WITHOUT_JEST_SETUP, when: { i18n: 'none', example: false, 'unit-tests': true } },
  {
    ...WITHOUT_JEST_SETUP,
    when: { i18n: 'none', example: true, 'server-state': true, 'unit-tests': true },
  },
];
