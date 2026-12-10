import type { FileEdit, StackChange } from '#src/shared/features/stack/StackTypes.ts';
import { readText } from '#src/features/stacks/lib/readText.ts';

const UNIT_TESTS_OFF = { 'unit-tests': false };

export const FRONTEND_MOCKS_ENTRY = 'test/support/mocks/**/*.{ts,tsx}';

const TEST_DOCS: FileEdit[] = [
  { file: 'AGENTS.md', dropLines: '- A unit test sits in `test/unit/`' },
  { file: 'docs/reference/commands.md', dropLines: '| `npm test` |' },
];

const CI_STEP_WITHOUT_TESTS: FileEdit = {
  file: '.github/workflows/ci.yml',
  dropLines: '      - run: npm test',
};

const CI_WITHOUT_TESTS: StackChange = {
  when: { ...UNIT_TESTS_OFF, ci: true },
  edits: [
    CI_STEP_WITHOUT_TESTS,
    { file: 'docs/reference/commands.md', replace: 'runs `check`, `test`', with: 'runs `check`' },
  ],
};

const AGENTS_WITHOUT_NPM_TEST: FileEdit = {
  file: 'AGENTS.md',
  replace: ' Then run `npm test`.',
  with: '',
};

const COMPILER_WITHOUT_VITEST: StackChange = {
  when: { ...UNIT_TESTS_OFF, 'react-compiler': true },
  edits: [
    {
      file: 'docs/reference/verifications.md',
      replace: readText('no-unit-tests/verifications-md-replace.txt'),
      with: '',
    },
  ],
};

export const FRONTEND_NO_UNIT_TESTS: StackChange[] = [
  {
    when: UNIT_TESTS_OFF,
    remove: ['vitest.config.ts'],
    discard: ['test/unit', 'test/integration', 'test/support'],
    removeKnipEntries: [FRONTEND_MOCKS_ENTRY],
    edits: [
      ...TEST_DOCS,
      { file: 'package.json', replace: ' vitest.config.ts', with: '' },
      { file: 'tsconfig.test.json', dropLines: '"vitest.config.ts"' },
      { file: 'docs/reference/verifications.md', dropLines: '| Unit |' },
      { file: 'docs/reference/verifications.md', dropLines: 'A double of `src/` lives in' },
    ],
    removeScripts: ['test', 'test:unit', 'test:watch'],
    removeDependencies: ['vitest'],
  },
  {
    when: { ...UNIT_TESTS_OFF, i18n: ['en', 'en-fr'] },
    remove: ['vitest.setup.ts'],
    edits: [
      { file: 'package.json', replace: ' vitest.setup.ts', with: '' },
      { file: 'tsconfig.test.json', dropLines: '"vitest.setup.ts"' },
      { file: 'AGENTS.md', dropLines: '- `vitest.setup.ts` follows the rules of `test/support/`' },
      {
        file: 'docs/reference/verifications.md',
        replace: readText('frontend/verifications-md-replace-3.txt'),
        with: '',
      },
    ],
  },
  {
    when: { ...UNIT_TESTS_OFF, e2e: true },
    edits: [
      {
        file: 'AGENTS.md',
        replace: 'Then run `npm test`, and `npm run e2e` when',
        with: 'Then run `npm run e2e` when',
      },
    ],
  },
  {
    when: { ...UNIT_TESTS_OFF, e2e: false },
    edits: [
      AGENTS_WITHOUT_NPM_TEST,
      { file: 'docs/reference/verifications.md', dropSection: '## Tests' },
    ],
  },
  CI_WITHOUT_TESTS,
  COMPILER_WITHOUT_VITEST,
];

export const NATIVE_NO_UNIT_TESTS: StackChange[] = [
  {
    when: UNIT_TESTS_OFF,
    discard: ['test', 'jest.setup.ts'],
    removeKnipEntries: [FRONTEND_MOCKS_ENTRY],
    edits: [
      ...TEST_DOCS,
      AGENTS_WITHOUT_NPM_TEST,
      { file: 'package.json', replace: ' jest.setup.ts', with: '' },
      { file: 'AGENTS.md', dropLines: '- `jest.setup.ts` follows the rules of `test/support/`' },
      {
        file: 'tsconfig.test.json',
        replace: '"types": ["expo/types", "node", "jest"]',
        with: '"types": ["expo/types", "node"]',
      },
      { file: 'docs/reference/verifications.md', dropSection: '## Tests' },
    ],
    removeScripts: ['test', 'test:watch'],
    removePackageFields: ['jest'],
    removeDependencies: ['jest', 'jest-expo', '@types/jest', '@jest/globals'],
  },
  CI_WITHOUT_TESTS,
];

export const WITHOUT_TEST_SUPPORT_ALIAS: FileEdit[] = [
  {
    file: 'package.json',
    replace: '"#src/*": "./src/*",\n    "#test-support/*": "./test/support/*"',
    with: '"#src/*": "./src/*"',
  },
  {
    file: 'docs/reference/verifications.md',
    replace: ', and `#test-support/` in `test/support/`)',
    with: ', and `#test-support/` once you add it for `test/support/`)',
  },
];
export const SERVER_MOCKS_ENTRY = 'test/support/mocks/**/*.ts';

export const SERVER_MOCKS_ADVICE = readText('no-unit-tests/mocks-entry-advice.txt');

const NODE_TEST_AND_TESTING_IN_DOCS =
  ', `@brutalway/oxlint-config-node-test` and `@brutalway/oxlint-config-testing`';

export const SERVER_NO_UNIT_TESTS: StackChange[] = [
  {
    when: UNIT_TESTS_OFF,
    discard: ['test'],
    edits: [
      ...TEST_DOCS,
      AGENTS_WITHOUT_NPM_TEST,
      {
        file: 'oxlint.config.ts',
        replace: "import { nodeTestConfig } from '@brutalway/oxlint-config-node-test';\n",
        with: '',
      },
      {
        file: 'oxlint.config.ts',
        replace: "import { testingConfig } from '@brutalway/oxlint-config-testing';\n",
        with: '',
      },
      { file: 'oxlint.config.ts', replace: ', nodeTestConfig, testingConfig]', with: ']' },
      ...WITHOUT_TEST_SUPPORT_ALIAS,
      { file: 'docs/reference/verifications.md', replace: NODE_TEST_AND_TESTING_IN_DOCS, with: '' },
      {
        file: 'docs/reference/verifications.md',
        replace: 'level), `@brutalway/oxlint-config-',
        with: 'level) and `@brutalway/oxlint-config-',
      },
      { file: 'docs/reference/verifications.md', dropSection: '## Tests' },
    ],
    removeScripts: ['test'],
    removeKnipEntries: [SERVER_MOCKS_ENTRY],
    removeDependencies: ['@brutalway/oxlint-config-node-test', '@brutalway/oxlint-config-testing'],
  },
  { when: { ...UNIT_TESTS_OFF, ci: true }, edits: [CI_STEP_WITHOUT_TESTS] },
];

export const NEXT_NO_UNIT_TESTS: StackChange[] = [
  { when: UNIT_TESTS_OFF, removeDependencies: ['@vitejs/plugin-react', 'vite'] },
  {
    when: { ...UNIT_TESTS_OFF, 'react-compiler': true },
    edits: [{ file: 'knip.json', replace: '\n    "babel-plugin-react-compiler",', with: '' }],
  },
];
