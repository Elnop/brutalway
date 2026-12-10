import type { FileEdit } from '#src/shared/features/stack/StackTypes.ts';
import { readText } from '#src/features/stacks/lib/readText.ts';

export const PERSISTENCE_DOC = readText('react-native/persistence-doc.txt');

const ASYNC_STORAGE_MOCK = `jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

`;

export const WITHOUT_ASYNC_STORAGE: FileEdit[] = [
  { file: 'jest.setup.ts', replace: ASYNC_STORAGE_MOCK, with: '' },
  { file: 'jest.setup.ts', replace: "import { jest } from '@jest/globals';\n", with: '' },
  {
    file: 'docs/reference/verifications.md',
    replace: ', and swaps AsyncStorage for the in-memory mock of the package.',
    with: '.',
  },
  {
    file: 'AGENTS.md',
    replace: ', and mocks AsyncStorage with the module of the package.',
    with: '.',
  },
];

export const SERVER_STATE_LAYOUT = `    <I18nProvider>
      <QueryProvider>
        <Stack screenOptions={STACK_SCREEN_OPTIONS} />
      </QueryProvider>
    </I18nProvider>`;

export const PLAIN_LAYOUT = `    <I18nProvider>
      <Stack screenOptions={STACK_SCREEN_OPTIONS} />
    </I18nProvider>`;

export const SERVER_STATE_README = readText('react-native/server-state-readme.txt');

export const I18N_README = readText('react-native/i18-n-readme.txt');

export const DARK_COLORS = `const DARK = {
  ink: '#f4ede0',
  paper: '#1f1d1a',
  page: '#12110f',
  yellow: '#f2df8a',
  pink: '#f0a6d6',
  blue: '#9fb4f5',
  onAccent: '#111111',
  focus: '#b3c5ff',
} as const;

const COLORS = Appearance.getColorScheme() === 'dark' ? DARK : LIGHT;

`;

export const DARK_THEME_README = readText('react-native/dark-theme-readme.txt');

export const REACT_COMPILER_DOC = readText('react-native/react-compiler-doc.txt');

export const ANALYTICS_MODULE_README = readText('react-native/analytics-module-readme.txt');

export const ANALYTICS_POSTHOG_README = readText('react-native/analytics-posthog-readme.txt');

export const COVERAGE_JEST = `    "collectCoverageFrom": [
      "src/**/*.{ts,tsx}",
      "!src/app/**",
      "!**/*{Container,Layout,Page,Provider}.tsx",
      "!**/use[A-Z]*.ts",
      "!**/*{Client,Tracker,Keys,Types,Config,Schemas,Storage}.ts"
    ],
    "coverageReporters": ["text"],
    "coverageThreshold": {
      "global": { "lines": 90, "functions": 90, "branches": 90, "statements": 90 }
    },
`;

export const COVERAGE_DOC = readText('react-native/coverage-doc.txt');

export const TESTS_PARAGRAPH = readText('react-native/tests-paragraph.txt');

export const EXPO_GO_README = readText('react-native/expo-go-readme.txt');

export const DEV_BUILD_README = readText('react-native/dev-build-readme.txt');

export const EXPO_GO_COMMANDS = readText('react-native/expo-go-commands.txt');

export const DEV_BUILD_COMMANDS = readText('react-native/dev-build-commands.txt');
