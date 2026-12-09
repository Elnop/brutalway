import { LEVEL_CHANGES } from '#src/features/stacks/configs/levelChangesConfig.ts';
import { LEVEL_OPTION } from '#src/features/stacks/configs/LevelConfig.ts';
import { PACKAGE_MANAGER_OPTION } from '#src/shared/stack/configs/PackageManagerConfig.ts';
import { domainLayoutChanges } from '#src/features/stacks/lib/domainLayoutChanges.ts';
import {
  FRONTEND_NO_UNIT_TESTS,
  NEXT_NO_UNIT_TESTS,
} from '#src/features/stacks/configs/noUnitTestsConfig.ts';
import type { Stack } from '#src/shared/stack/StackTypes.ts';
import { fillAnchors } from '#src/features/stacks/lib/fillAnchors.ts';
import { i18nLocaleEdits } from '#src/features/stacks/lib/i18nLocaleEdits.ts';
import { serverStateExtends } from '#src/features/stacks/lib/serverStateExtends.ts';
import { normalizeTitleChanges } from '#src/features/stacks/lib/normalizeTitleChanges.ts';
import { fillText } from '#src/features/stacks/lib/fillText.ts';
import { readText } from '#src/features/stacks/lib/readText.ts';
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
  FRONTEND_FORMS_SERVER_STATE,
  FRONTEND_SERVER_STATE,
  FRONTEND_SERVER_STATE_AGENTS,
  FRONTEND_I18N_AND_TESTS,
  FRONTEND_NO_ZUSTAND,
  FRONTEND_SKELETON,
  FRONTEND_TAILWIND,
  FRONTEND_TEST_SWITCHES,
  FRONTEND_UI_AND_STYLING,
  WEB_CREATE_I18N,
} from '#src/features/stacks/configs/frontendChangesConfig.ts';
import {
  FRONTEND_NO_I18N,
  FRONTEND_NO_I18N_FORMS,
  FRONTEND_NO_I18N_LINT,
  FRONTEND_NO_I18N_LOOKS,
  WEB_NO_I18N,
} from '#src/features/stacks/configs/frontendNoI18nConfig.ts';

const I18N_README = readText('next/i18-n-readme.txt');

const SERVER_STATE_README = readText('next/server-state-readme.txt');

const SERVER_STATE_VERIFICATION = readText('next/server-state-verification.txt');

const QUERY_PROVIDER_IMPORT =
  "import { QueryProvider } from '@/features/query-client/QueryProvider.tsx';\n";

const REQUEST_LANGUAGE_IMPORT =
  "import { requestLanguage } from '@/features/language-switch/lib/requestLanguage.ts';\n";

const REACT_COMPILER_DOC = readText('next/react-compiler-doc.txt');

const ANALYTICS_POSTHOG_README = readText('next/analytics-posthog-readme.txt');

const QUERY_PROVIDER_IN_I18N =
  '>\n          <QueryProvider>{children}</QueryProvider>\n        </I18nProvider>';

const HOME_SIGNATURE =
  "export default function Home() {\n  const t = createI18n().getFixedT(null, 'app');";

const KNIP_WITH_COMPILER =
  '"ignoreDependencies": [\n    "@swc/core",\n    "babel-plugin-react-compiler",\n';

const ANCHORS = {
  template: 'next',
  preset: 'nextConfig',
  presetImport: "import { nextConfig } from '@brutalway/oxlint-config-next';",
  aliasFile: 'vitest.config.ts',
  ignorePatterns: "'.next', 'next-env.d.ts'",
  cspFile: 'src/proxy.ts',
  lint: readText('next/lint-83.txt'),
  lintWithoutE2e: readText('next/lint-without-e2e-85.txt'),
  testsLintLine: readText('next/tests-lint-line-87.txt'),
  coverageEntries: readText('next/coverage-entries-89.txt'),
  coverageLeftOut: readText('next/coverage-left-out-91.txt'),
};

const DOMAIN_OVERRIDES: Record<string, string> = {
  [readText('frontend/layout-md-replace.txt')]: readText('next/layout-md-replace-2.txt'),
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

export const nextStack: Stack = {
  id: 'next',
  label: 'Next.js + React',
  directory: 'templates/next',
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
              file: 'AGENTS.md',
              replace: ' The todo example is the domain `src/domains/todos/`.',
              with: '',
            },
          ],
        },
        {
          when: { example: false },
          edits: [
            {
              file: 'docs/concepts/architecture.md',
              replace: readText('next/architecture-md-replace.txt'),
              with: 'goes on the orchestrators that read a store.',
            },
            {
              file: 'docs/concepts/architecture.md',
              replace: readText('next/architecture-md-replace-2.txt'),
              with: 'State lives in zustand stores in the browser, like in template-vite.',
            },
          ],
        },
        ...FRONTEND_TAILWIND,
        {
          when: { styling: 'tailwind' },
          addDevDependencies: { '@tailwindcss/postcss': '4.3.5' },
        },
        ...FRONTEND_UI_AND_STYLING,
        ...FRONTEND_NO_I18N_LOOKS,
        ...FRONTEND_SERVER_STATE,
        {
          when: { 'server-state': true },
          edits: [
            {
              file: 'oxlint.config.ts',
              after: '{{presetImport}}\n',
              insert: readText('next/oxlint-config-ts-insert.txt'),
            },
            {
              file: 'oxlint.config.ts',
              replace: ', {{preset}}, tanstackQueryConfig',
              with: ', {{preset}}, noServerFunctionsConfig, tanstackQueryConfig',
            },
            {
              file: 'docs/concepts/architecture.md',
              replace:
                'the `QueryClient` is created by `src/features/query-client/QueryProvider.tsx`,',
              with: readText('next/architecture-md-with.txt'),
            },
            {
              file: 'docs/reference/verifications.md',
              replace: readText('next/verifications-md-replace.txt'),
              with: SERVER_STATE_VERIFICATION,
            },
          ],
        },
        {
          when: { 'server-state': true, i18n: ['en', 'en-fr'] },
          edits: [
            {
              file: 'src/app/layout.tsx',
              after: "import { I18nProvider } from '@/app/I18nProvider.tsx';\n",
              insert: QUERY_PROVIDER_IMPORT,
            },
            {
              file: 'src/app/layout.tsx',
              replace: '>{children}</I18nProvider>',
              with: QUERY_PROVIDER_IN_I18N,
            },
          ],
        },
        {
          when: { 'server-state': true, i18n: 'none' },
          edits: [
            {
              file: 'src/app/layout.tsx',
              after: "import '@/app/globals.css';\n",
              insert: QUERY_PROVIDER_IMPORT,
            },
            {
              file: 'src/app/layout.tsx',
              replace: '<body>{children}</body>',
              with: '<body>\n        <QueryProvider>{children}</QueryProvider>\n      </body>',
            },
          ],
        },
        {
          when: { 'server-state': true, example: true },
          overlay: 'server-state-example',
          remove: [
            'src/shared/todos/useTodos.ts',
            'src/shared/todos/todosStore.ts',
            'src/shared/todos/lib/todosSelectors.ts',
          ],
          edits: [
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
            {
              file: 'docs/concepts/architecture.md',
              replace: readText('next/architecture-md-replace-3.txt'),
              with: readText('next/architecture-md-with-3.txt'),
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
        ...serverStateExtends({
          preset: 'nextConfig',
          serverState: ['noServerFunctionsConfig', 'tanstackQueryConfig'],
        }),
        {
          when: { i18n: 'en-fr' },
          overlay: 'i18n',
          edits: [
            ...i18nLocaleEdits(WEB_CREATE_I18N),
            {
              file: 'src/app/layout.tsx',
              replace: "import { connection } from 'next/server';\n",
              with: '',
            },
            {
              file: 'src/app/layout.tsx',
              after: "import { I18nProvider } from '@/app/I18nProvider.tsx';\n",
              insert: REQUEST_LANGUAGE_IMPORT,
            },
            {
              file: 'src/app/layout.tsx',
              replace: readText('next/layout-tsx-replace.txt'),
              with: readText('next/layout-tsx-with.txt'),
            },
            {
              file: 'src/app/layout.tsx',
              replace: '  await connection();\n  return (\n    <html lang="en">',
              with: readText('next/layout-tsx-with-2.txt'),
            },
            {
              file: 'src/app/layout.tsx',
              replace: '<I18nProvider>',
              with: '<I18nProvider language={language}>',
            },
            {
              file: 'src/app/page.tsx',
              after: "import { createI18n } from '@/app/createI18n.ts';\n",
              insert: fillText('next/page-i18n-imports.txt', {
                requestLanguageImport: REQUEST_LANGUAGE_IMPORT,
              }),
            },
            {
              file: 'src/app/page.tsx',
              replace: HOME_SIGNATURE,
              with: readText('next/page-tsx-with.txt'),
            },
            {
              file: 'src/app/page.tsx',
              before: '      </header>',
              insert: '        <LanguageContainer />\n',
            },
            {
              file: 'docs/reference/verifications.md',
              replace:
                'so `src/app/layout.tsx` calls `connection()` and every page renders on request',
              with: readText('next/verifications-md-with.txt'),
            },
            {
              file: 'docs/guides/translations.md',
              replace: readText('next/translations-md-replace.txt'),
              with: readText('next/translations-md-with.txt'),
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
        {
          when: { zustand: false },
          edits: [{ file: 'docs/concepts/architecture.md', dropLines: 'like in template-vite.' }],
        },
        ...FRONTEND_TEST_SWITCHES,
        {
          when: { 'component-tests': false, example: false },
          remove: ['test/unit/app/I18nProvider.test.tsx'],
        },
        {
          when: { 'component-tests': true, example: false, i18n: 'en' },
          remove: ['test/unit/app/I18nProvider.test.tsx'],
        },
        {
          when: { 'server-state': true, coverage: true },
          edits: [
            {
              file: 'vitest.config.ts',
              after: "          'src/proxy.ts',\n",
              insert: "          'src/features/query-client/QueryProvider.tsx',\n",
            },
            {
              file: 'docs/reference/verifications.md',
              replace: ' and the `requestX.ts` files that read the request are left out',
              with: readText('next/verifications-md-with-2.txt'),
            },
          ],
        },
        {
          when: { e2e: false },
          edits: [
            {
              file: 'docs/reference/verifications.md',
              replace: readText('next/verifications-md-replace-2.txt'),
              with: 'A script or a request from another origin is refused: allow it',
            },
          ],
        },
        ...FRONTEND_E2E_AND_REPOSITORY,
        ...FRONTEND_COMPILER,
        {
          when: { 'react-compiler': true },
          edits: [
            {
              file: 'next.config.ts',
              after: '  poweredByHeader: false,\n',
              insert: '  reactCompiler: true,\n',
            },
            {
              file: 'docs/reference/verifications.md',
              before: '## Dependencies',
              insert: REACT_COMPILER_DOC,
            },
            {
              file: 'knip.json',
              replace: '"ignoreDependencies": [\n    "@swc/core",\n',
              with: KNIP_WITH_COMPILER,
            },
          ],
          addDevDependencies: { 'babel-plugin-react-compiler': '1.0.0' },
        },
        {
          when: { 'react-compiler': true, example: true, 'server-state': false },
          edits: [
            {
              file: 'src/features/todo-list/useTodoList.ts',
              replace: "import { useMemo } from 'react';\n",
              with: '',
            },
            {
              file: 'src/features/todo-list/useTodoList.ts',
              replace: readText('frontend/use-todo-list-ts-replace-2.txt'),
              with: 'const todos = selectVisibleTodos({ todos: allTodos, filter });',
            },
          ],
        },
        ...FRONTEND_ANALYTICS,
        {
          when: { analytics: 'posthog' },
          edits: [
            { file: 'README.md', before: '## Documentation', insert: ANALYTICS_POSTHOG_README },
          ],
        },
        ...FRONTEND_ANALYTICS_AND_AGENTS,
        { when: { analytics: 'module' }, overlay: 'analytics-home' },
        { when: { analytics: 'posthog' }, overlay: 'analytics-home' },
        ...FRONTEND_SERVER_STATE_AGENTS,
        ...FRONTEND_AGENTS_AND_THEME,
        ...FRONTEND_NO_I18N,
        ...WEB_NO_I18N,
        {
          when: { i18n: 'none' },
          edits: [
            {
              file: 'docs/reference/layout.md',
              replace: readText('next/layout-md-replace.txt'),
              with: '.',
            },
            {
              file: 'docs/reference/verifications.md',
              replace: ', then the i18next config.',
              with: '.',
            },
          ],
        },
        ...FRONTEND_NO_UNIT_TESTS,
        ...NEXT_NO_UNIT_TESTS,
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
