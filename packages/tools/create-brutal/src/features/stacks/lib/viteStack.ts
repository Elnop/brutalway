import { LEVEL_CHANGES } from '#src/features/stacks/configs/levelChangesConfig.ts';
import { LEVEL_OPTION } from '#src/features/stacks/configs/LevelConfig.ts';
import { PACKAGE_MANAGER_OPTION } from '#src/shared/stack/configs/PackageManagerConfig.ts';
import { domainLayoutChanges } from '#src/features/stacks/lib/domainLayoutChanges.ts';
import { FRONTEND_NO_UNIT_TESTS } from '#src/features/stacks/configs/noUnitTestsConfig.ts';
import type { FileEdit, Stack, StackChange } from '#src/shared/stack/StackTypes.ts';
import { normalizeTitleChanges } from '#src/features/stacks/lib/normalizeTitleChanges.ts';
import { fillAnchors } from '#src/features/stacks/lib/fillAnchors.ts';
import {
  FRONTEND_FEATURE_OPTIONS,
  FRONTEND_LOOK_OPTIONS,
  FRONTEND_AGENTS_AND_THEME,
  FRONTEND_ANALYTICS,
  FRONTEND_ANALYTICS_AND_AGENTS,
  FRONTEND_BASE,
  FRONTEND_COMPILER,
  FRONTEND_E2E_AND_REPOSITORY,
  FRONTEND_FORMS,
  FORMS_SCHEMAS_IN_TITLE_FORM,
  FRONTEND_FORMS_EXAMPLE,
  FRONTEND_I18N_AND_TESTS,
  FRONTEND_NO_ZUSTAND,
  FRONTEND_SKELETON,
  FRONTEND_TAILWIND,
  FRONTEND_TEST_SWITCHES,
  FRONTEND_UI_AND_STYLING,
  FRONTEND_COMPILER_EXAMPLE,
  FRONTEND_FORMS_SERVER_STATE,
  FRONTEND_SERVER_STATE,
  FRONTEND_SERVER_STATE_AGENTS,
  WEB_CREATE_I18N,
} from '#src/features/stacks/configs/frontendChangesConfig.ts';
import {
  FRONTEND_NO_I18N,
  FRONTEND_NO_I18N_FORMS,
  FRONTEND_NO_I18N_LINT,
  FRONTEND_NO_I18N_LOOKS,
  WEB_NO_I18N,
} from '#src/features/stacks/configs/frontendNoI18nConfig.ts';
import { i18nLocaleEdits } from '#src/features/stacks/lib/i18nLocaleEdits.ts';
import { serverStateExtends } from '#src/features/stacks/lib/serverStateExtends.ts';
import { readText } from '#src/features/stacks/lib/readText.ts';

const SERVER_STATE_README = readText('vite/server-state-readme.txt');

const I18N_README = readText('vite/i18-n-readme.txt');

const REACT_COMPILER_PLUGINS = `const reactCompiler =
  process.env['VITEST'] === undefined ? [babel({ presets: [reactCompilerPreset()] })] : [];

`;

const REACT_COMPILER_DOC = readText('vite/react-compiler-doc.txt');

const ANALYTICS_POSTHOG_README = readText('vite/analytics-posthog-readme.txt');

const ANALYTICS_IMPORT =
  "import { analyticsTracker } from '@/shared/analytics/analyticsTracker.ts';\n";

const APP_OPENED_IMPORTS: StackChange[] = [
  {
    when: { analytics: ['module', 'posthog'], i18n: ['en', 'en-fr'] },
    edits: [
      {
        file: 'src/main.tsx',
        after: "import { createI18n } from '@/app/createI18n.ts';\n",
        insert: ANALYTICS_IMPORT,
      },
    ],
  },
  {
    when: { analytics: ['module', 'posthog'], i18n: 'none' },
    edits: [
      {
        file: 'src/main.tsx',
        after: "import { App } from '@/app/App.tsx';\n",
        insert: ANALYTICS_IMPORT,
      },
    ],
  },
];

const APP_OPENED: FileEdit[] = [
  {
    file: 'src/main.tsx',
    after: '  </StrictMode>,\n);\n',
    insert: "\nanalyticsTracker.track('app_opened');\n",
  },
];

const ANCHORS = {
  template: 'vite',
  preset: 'reactViteConfig',
  presetImport: "import { reactViteConfig } from '@brutalway/oxlint-config-react-vite';",
  aliasFile: 'vite.config.ts',
  ignorePatterns: "'dist'",
  cspFile: 'securityHeaders.ts',
  lint: readText('vite/lint-111.txt'),
  lintWithoutE2e: readText('vite/lint-without-e2e-113.txt'),
  testsLintLine: readText('next/tests-lint-line-87.txt'),
  coverageEntries: "          'src/main.tsx',\n",
  coverageLeftOut: ' and `src/app/`',
};

const DOMAIN_OVERRIDES: Record<string, string> = {
  [readText('frontend/layout-md-replace.txt')]: readText('vite/layout-md-replace.txt'),
  '1. Delete `src/features/todo-list/`': '1. Delete `src/domains/todos/`',
  'import type { TodoFilterSchema, TodoSchema } from':
    'import type {\n  TodoFilterSchema,\n  TodoSchema,\n} from',
  'import type { TodoDraftSchema, TodoFilterSchema, TodoSchema } from':
    'import type {\n  TodoDraftSchema,\n  TodoFilterSchema,\n  TodoSchema,\n} from',
  'import type { Todo, TodoFilter, TodoUpdate }':
    'import type {\n  Todo,\n  TodoFilter,\n  TodoUpdate,\n}',
  'import type { Todo, TodoDraft, TodoFilter, TodoUpdate }':
    'import type {\n  Todo,\n  TodoDraft,\n  TodoFilter,\n  TodoUpdate,\n}',
};

export const viteStack: Stack = {
  id: 'vite',
  label: 'Vite + React',
  directory: 'templates/vite',
  options: [
    LEVEL_OPTION,
    ...FRONTEND_LOOK_OPTIONS,
    {
      id: 'server-state',
      message: 'Read and write the data through an API with TanStack Query?',
      default: false,
    },
    ...FRONTEND_FEATURE_OPTIONS,
    PACKAGE_MANAGER_OPTION,
  ],
  changes: domainLayoutChanges(
    fillAnchors(
      [
        ...LEVEL_CHANGES,
        ...FRONTEND_BASE,
        ...FRONTEND_NO_I18N_LINT,
        ...FRONTEND_SKELETON,
        {
          when: { example: false },
          edits: [
            {
              file: 'index.html',
              replace: '<title>Todos</title>',
              with: '<title>__PROJECT_NAME__</title>',
            },
          ],
        },
        {
          when: { example: false },
          edits: [
            {
              file: 'AGENTS.md',
              replace: ' The todo example is the domain `src/domains/todos/`.',
              with: '',
            },
          ],
        },
        ...FRONTEND_TAILWIND,
        {
          when: { styling: 'tailwind' },
          edits: [
            {
              file: 'vite.config.ts',
              after: "import react from '@vitejs/plugin-react';\n",
              insert: "import tailwindcss from '@tailwindcss/vite';\n",
            },
            {
              file: 'vite.config.ts',
              replace: 'plugins: [react()',
              with: 'plugins: [react(), tailwindcss()',
            },
          ],
          addDevDependencies: { '@tailwindcss/vite': '4.3.5' },
        },
        ...FRONTEND_UI_AND_STYLING,
        ...FRONTEND_NO_I18N_LOOKS,
        ...FRONTEND_SERVER_STATE,
        { when: { 'server-state': true, i18n: 'none' }, overlay: 'no-i18n-server-state' },
        {
          when: { 'server-state': true, example: true },
          overlay: 'server-state-example',
          remove: [
            'src/shared/todos/useTodos.ts',
            'src/shared/todos/todosStore.ts',
            'src/shared/todos/lib/todosSelectors.ts',
          ],
          edits: [
            {
              file: 'vite.config.ts',
              after: "import react from '@vitejs/plugin-react';\n",
              insert: "import { devApi } from './devApi.ts';\n",
            },
            {
              file: 'vite.config.ts',
              replace: 'plugins: [react()',
              with: 'plugins: [react(), devApi()',
            },
            { file: 'README.md', before: '## Documentation', insert: SERVER_STATE_README },
            {
              file: 'docs/reference/layout.md',
              replace: '`src/shared/todos/` holds the tasks and the current filter,',
              with: readText('next/layout-md-with.txt'),
            },
            {
              file: 'docs/concepts/architecture.md',
              replace: readText('frontend/architecture-md-replace-2.txt'),
              with: readText('next/architecture-md-with-2.txt'),
            },
          ],
          addDependencies: { zod: '4.6.7' },
        },
        ...FRONTEND_FORMS,
        ...FRONTEND_FORMS_EXAMPLE,
        ...FRONTEND_NO_I18N_FORMS,
        {
          when: { forms: true, example: true, 'server-state': false },
          ...FORMS_SCHEMAS_IN_TITLE_FORM,
        },
        ...FRONTEND_FORMS_SERVER_STATE,
        ...normalizeTitleChanges(['docs/reference/verifications.md']),
        ...serverStateExtends({ preset: 'reactViteConfig', serverState: ['tanstackQueryConfig'] }),
        {
          when: { i18n: 'en-fr' },
          overlay: 'i18n',
          edits: [
            ...i18nLocaleEdits(WEB_CREATE_I18N),
            {
              file: 'src/main.tsx',
              after: "import { createI18n } from '@/app/createI18n.ts';\n",
              insert: readText('vite/main-tsx-insert.txt'),
            },
            {
              file: 'src/main.tsx',
              replace: 'const i18n = createI18n();',
              with: 'const i18n = createI18n(preferredLanguage());\nfollowLanguage(i18n);',
            },
            {
              file: 'src/app/App.tsx',
              after: "import { useTranslation } from 'react-i18next';\n",
              insert: readText('vite/app-tsx-insert.txt'),
            },
            {
              file: 'src/app/App.tsx',
              before: '      </header>',
              insert: '        <LanguageSwitchContainer />\n',
            },
            {
              file: 'docs/guides/translations.md',
              replace: readText('next/translations-md-replace-2.txt'),
              with: I18N_README,
            },
          ],
        },
        ...FRONTEND_I18N_AND_TESTS,
        ...FRONTEND_NO_ZUSTAND,
        ...FRONTEND_TEST_SWITCHES,
        {
          when: { e2e: false },
          edits: [
            {
              file: 'docs/reference/verifications.md',
              replace: '`vite preview` sends them, so the e2e tests run under them, and',
              with: '`vite preview` sends them, and',
            },
            {
              file: 'docs/reference/verifications.md',
              replace: readText('vite/verifications-md-replace.txt'),
              with: 'A script or a request from another origin is then refused: allow it',
            },
          ],
        },
        ...FRONTEND_E2E_AND_REPOSITORY,
        {
          when: { 'server-state': true, example: true },
          edits: [
            {
              file: 'package.json',
              replace: 'oxlint.config.ts vite.config.ts',
              with: 'oxlint.config.ts vite.config.ts devApi.ts devApiRoutes.ts',
            },
            {
              file: 'tsconfig.test.json',
              replace: '"vite.config.ts",',
              with: '"vite.config.ts", "devApi.ts", "devApiRoutes.ts",',
            },
            {
              file: 'oxlint.config.ts',
              replace: "files: ['*.config.ts']",
              with: "files: ['*.config.ts', 'devApi.ts']",
            },
          ],
        },
        ...FRONTEND_COMPILER,
        {
          when: { 'react-compiler': true },
          edits: [
            {
              file: 'vite.config.ts',
              replace: "import react from '@vitejs/plugin-react';\n",
              with: readText('vite/vite-config-ts-with.txt'),
            },
            {
              file: 'vite.config.ts',
              before: 'export default defineConfig({',
              insert: REACT_COMPILER_PLUGINS,
            },
            {
              file: 'vite.config.ts',
              replace: 'plugins: [react()',
              with: 'plugins: [react(), ...reactCompiler',
            },
            {
              file: 'docs/reference/verifications.md',
              before: '## Dependencies',
              insert: REACT_COMPILER_DOC,
            },
            {
              file: 'knip.json',
              replace: '"ignoreDependencies": [\n    "@swc/core",\n',
              with: readText('vite/knip-json-with.txt'),
            },
          ],
          addDevDependencies: {
            '@babel/core': '8.1.5',
            '@rolldown/plugin-babel': '0.3.2',
            'babel-plugin-react-compiler': '1.0.0',
          },
        },
        ...FRONTEND_COMPILER_EXAMPLE,
        ...FRONTEND_ANALYTICS,
        {
          when: { analytics: 'posthog' },
          edits: [
            { file: 'README.md', before: '## Documentation', insert: ANALYTICS_POSTHOG_README },
          ],
        },
        ...FRONTEND_ANALYTICS_AND_AGENTS,
        ...APP_OPENED_IMPORTS,
        { when: { analytics: ['module', 'posthog'] }, edits: APP_OPENED },
        ...FRONTEND_SERVER_STATE_AGENTS,
        ...FRONTEND_AGENTS_AND_THEME,
        ...FRONTEND_NO_I18N,
        ...WEB_NO_I18N,
        {
          when: { i18n: 'none' },
          edits: [
            {
              file: 'docs/reference/layout.md',
              dropLines: 'The messages are data, so they live in a `locales/<language>/` folder',
            },
            {
              file: 'docs/reference/verifications.md',
              replace: readText('vite/verifications-md-replace-2.txt'),
              with: '.',
            },
          ],
        },
        ...FRONTEND_NO_UNIT_TESTS,
      ],
      ANCHORS,
    ),
    DOMAIN_OVERRIDES,
  ),
  nextSteps: (answers) => [
    ...(answers['e2e'] || answers['component-tests']
      ? ['npx playwright install --only-shell chromium']
      : []),
    'npm run dev',
  ],
};
