import type { FileEdit, StackChange, StackOption } from '#src/shared/features/stack/StackTypes.ts';
import { SHADCN_DEPENDENCIES, SHADCN_VERSION } from '#src/features/stacks/configs/shadcnConfig.ts';
import { FRONTEND_MOCKS_ENTRY } from '#src/features/stacks/configs/noUnitTestsConfig.ts';
import { frontendI18nLocales } from '#src/features/stacks/lib/frontendI18nLocales.ts';
import { TEMPLATE_ONLY_DOCS } from '#src/features/stacks/configs/templateDocsConfig.ts';
import { fillText } from '#src/features/stacks/lib/fillText.ts';
import { readText } from '#src/features/stacks/lib/readText.ts';

const CHROMIUM_LINE = '      - run: npx playwright install --with-deps --only-shell chromium\n';

const E2E_JOB = `
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
          cache: npm
      - run: npm ci
${CHROMIUM_LINE}      - run: npm run e2e
`;

const UNIT_PROJECT = `        {
          extends: true,
          test: {
            name: 'unit',
            mockReset: true,
            environment: 'node',
            include: ['test/{unit,integration}/**/*.test.ts'],
          },
        },
`;

const COMPONENT_PROJECT = `        {
          extends: true,
          test: {
            name: 'component',
            mockReset: true,
            include: ['test/{unit,integration}/**/*.test.tsx'],
            browser: {
              enabled: true,
              provider: playwright(),
              headless: true,
              instances: [{ browser: 'chromium' }],
            },
          },
        },
`;

const PRESENTER_TEST =
  'test/unit/domains/todos/features/todo-list/components/presenters/TodoInput.test.tsx';

const ANALYTICS_EVENTS_LINE =
  '- Events leave the app through `src/shared/features/analytics/analyticsTracker.ts` only.\n';

export const PRESENTER_TEST_EXAMPLE = {
  file: 'docs/concepts/architecture.md',
  replace: `, as \`${PRESENTER_TEST}\` does,`,
  with: ',',
};

const TAILWIND_DOC = readText('frontend/tailwind-doc.txt');

const CSS_MODULES_DOC = readText('frontend/css-modules-doc.txt');

const CSS_MODULES_TYPES = readText('frontend/css-modules-types.txt');

const STYLELINT_SETTINGS = '  "stylelint": {\n    "extends": "@brutalway/stylelint-config"\n  },\n';

const FORMS_LINT_DOC = readText('frontend/forms-lint-doc.txt');

const SHADCN_THEME = `  --shadow-hard-sm: 4px 4px 0 var(--color-ink);
  --shadow-xs: var(--shadow-hard-sm);
  --shadow-sm: var(--shadow-hard);

  --font-weight-*: initial;
  --font-weight-normal: 400;
  --font-weight-bold: 700;

  --radius-*: initial;
  --default-border-width: 3px;
}

@theme inline {
  --color-background: var(--color-paper);
  --color-foreground: var(--color-ink);
  --color-primary: var(--color-yellow);
  --color-primary-foreground: var(--color-on-accent);
  --color-secondary: var(--color-paper);
  --color-secondary-foreground: var(--color-ink);
  --color-destructive: var(--color-pink);
  --color-accent: var(--color-yellow);
  --color-accent-foreground: var(--color-on-accent);
  --color-card: var(--color-paper);
  --color-card-foreground: var(--color-ink);
  --color-muted-foreground: var(--color-ink);
  --color-border: var(--color-ink);
  --color-input: var(--color-ink);
  --color-ring: var(--color-focus);
}`;

const SHADCN_SLOTS = `  [data-slot='button'] {
    border: var(--default-border-width) solid var(--color-ink);
    font-weight: 700;
    box-shadow: var(--shadow-hard-sm);
    cursor: pointer;

    &:active:not(:disabled) {
      transform: translate(4px, 4px);
      box-shadow: none;
    }

    &[data-variant='destructive'] {
      color: var(--color-on-accent);
    }
  }

`;

const SHADCN_README = readText('frontend/shadcn-readme.txt');

const SHADCN_TYPESCRIPT_DOC = readText('frontend/shadcn-typescript-doc.txt');

const VENDORED_PRE_TOOL_USE = `    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "npx --no-install brutal-agent-hook --vendored third-party",
            "timeout": 10,
            "statusMessage": "refuses edits to vendored code"
          }
        ]
      }
    ],
`;

const SHADCN_LINT_DOC = readText('frontend/shadcn-lint-doc.txt');

const SHADCN_VERIFICATIONS_DOC = readText('frontend/shadcn-verifications-doc.txt');

const SHADCN_DRIFT_STEP = readText('frontend/shadcn-drift-step.txt');

const SHADCN_DRIFT_DOC = readText('frontend/shadcn-drift-doc.txt');

const THIRD_PARTY_CHECK_REPO =
  '"check-repo": { "allowedSubfolders": { "third-party": ["shadcn"] } },';

const THIRD_PARTY_REFERENCES = '  "references": [{ "path": "./tsconfig.third-party.json" }],\n';

const COVERAGE_CONFIG = `      coverage: {
        provider: 'v8',
        reporter: ['text'],
        include: ['src/**/*.{ts,tsx}'],
        exclude: [
{{coverageEntries}}          'src/app/**',
          '**/*{Container,Layout,Page,Provider}.tsx',
          '**/use[A-Z]*.ts',
          '**/*{Client,Tracker,Keys,Types,Config,Schemas,Storage}.ts',
        ],
        thresholds: { lines: 90, functions: 90, branches: 90, statements: 90 },
      },
`;

const COVERAGE_DOC = readText('frontend/coverage-doc.txt');

const REACT_COMPILER_LINT = `      {
        paths: [
          {
            name: 'react',
            importNames: ['useMemo', 'useCallback', 'memo'],
            message: 'The React Compiler memoizes: drop useMemo, useCallback and memo.',
          },
        ],
        patterns: [
`;

const ANALYTICS_MODULE_README = readText('frontend/analytics-module-readme.txt');

const ANALYTICS_LAYOUT_FUNCTION = `
  function addTodo(title: string) {
    list.add(title);
    analyticsTracker.track('todo_added');
  }
`;

const DARK_TOKENS = `  color-scheme: light dark;
}

@media (prefers-color-scheme: dark) {
  :root {
    --ink: #f4ede0;
    --paper: #1f1d1a;
    --page: #12110f;
    --yellow: #f2df8a;
    --pink: #f0a6d6;
    --blue: #9fb4f5;
    --focus: #b3c5ff;
  }
}
`;

const DARK_TAILWIND_TOKENS = `  html {
    color-scheme: light dark;
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --color-ink: #f4ede0;
      --color-paper: #1f1d1a;
      --color-page: #12110f;
      --color-yellow: #f2df8a;
      --color-pink: #f0a6d6;
      --color-blue: #9fb4f5;
      --color-focus: #b3c5ff;
    }
  }`;

const DARK_THEME_README = readText('frontend/dark-theme-readme.txt');

const CHROMIUM_DOC =
  'Component tests and e2e need headless Chromium: `npx playwright install --only-shell chromium`.';

const SERVER_STATE_LINT_DOC = readText('frontend/server-state-lint-doc.txt');

const SERVER_STATE_ARCHITECTURE = readText('frontend/server-state-architecture.txt');

const SRC_ALIAS =
  "{ find: /^@\\//u, replacement: fileURLToPath(new URL('./src/', import.meta.url)) }";

export const WEB_I18N_CONFIG = 'src/app/I18nConfig.ts';

export const NATIVE_I18N_CONFIG = 'src/I18nConfig.ts';

export const FRONTEND_LOOK_OPTIONS: StackOption[] = [
  {
    id: 'example',
    message: 'Keep the todo list example?',
    default: true,
    requires: { zustand: true },
  },
  { id: 'zustand', message: 'Add zustand for state?', default: true },
  {
    id: 'styling',
    message: 'How do you want to write styles?',
    default: 'css',
    values: [
      { id: 'css', label: 'Plain CSS files' },
      { id: 'css-modules', label: 'CSS Modules, a stylesheet next to each component' },
      { id: 'tailwind', label: 'Tailwind CSS, colors and fonts as tokens under @theme' },
    ],
  },
  {
    id: 'ui',
    message: 'Which UI primitives?',
    default: 'none',
    values: [
      { id: 'none', label: 'None, the components style plain elements' },
      {
        id: 'shadcn',
        label: 'shadcn/ui, vendored in third-party/shadcn/ (needs Tailwind)',
        requires: { styling: 'tailwind' },
      },
    ],
  },
  { id: 'dark-theme', message: 'Follow the dark mode of the system?', default: false },
];

export const FRONTEND_FEATURE_OPTIONS: StackOption[] = [
  { id: 'forms', message: 'Validate the forms with react-hook-form and Zod?', default: false },
  {
    id: 'i18n',
    message: 'Which languages should the app speak?',
    default: 'en',
    values: [
      { id: 'none', label: 'English only, written in the components, without i18next' },
      { id: 'en', label: 'English, through i18next' },
      { id: 'en-fr', label: 'English and French, with a language switch' },
    ],
    defaultBy: { id: 'level', values: { permissive: 'none', rigorous: 'none', brutal: 'en' } },
  },
  {
    id: 'react-compiler',
    message: 'Memoize with the React Compiler instead of useMemo and useCallback?',
    default: false,
  },
  {
    id: 'analytics',
    message: 'How should the app send product events?',
    default: 'none',
    values: [
      { id: 'none', label: 'It does not' },
      { id: 'module', label: 'Through one module of its own, to plug any tool into' },
      { id: 'posthog', label: 'Through that module, sending to PostHog' },
    ],
  },
  { id: 'unit-tests', message: 'Add unit tests (Vitest in Node)?', default: true },
  {
    id: 'component-tests',
    message: 'Add component tests (Vitest in Chromium)?',
    default: true,
    requires: { 'unit-tests': true },
  },
  {
    id: 'coverage',
    message:
      'Fail the tests under 90 % coverage of presenters, pure functions, selectors and stores?',
    default: false,
    requires: { 'component-tests': true },
  },
  { id: 'e2e', message: 'Add e2e tests (Playwright)?', default: true },
  {
    id: 'claude-hook',
    message: 'Add the Claude Code hook that lints each edited file?',
    default: true,
    independent: true,
  },
  { id: 'ci', message: 'Add the GitHub Actions workflow?', default: true },
];

export const FRONTEND_BASE: StackChange[] = [
  {
    when: {},
    remove: ['CHANGELOG.md'],
    edits: [
      { file: 'README.md', replace: '# template-{{template}}\n', with: '# __PROJECT_NAME__\n' },
    ],
  },
  TEMPLATE_ONLY_DOCS,
];

export const FRONTEND_SKELETON: StackChange[] = [
  {
    when: { example: false },
    remove: [
      'src/domains/todos/features/todo-list',
      'src/domains/todos/features/todo-stats',
      'src/domains/todos/shared/features/todos',
    ],
    discard: ['test/support'],
    removeKnipEntries: [FRONTEND_MOCKS_ENTRY],
    edits: [
      {
        file: 'README.md',
        replace: readText('frontend/readme-md-replace.txt'),
        with: 'The look',
      },
      {
        file: 'docs/reference/layout.md',
        replace: '{{layoutWithDomain}}',
        with: '',
      },
      {
        file: 'docs/guides/start-your-own-app.md',
        dropLines: '1. Delete `src/domains/todos/`',
      },
      {
        file: 'docs/guides/translations.md',
        replace: readText('frontend/translations-md-replace.txt'),
        with: 'owns them, and `src/app/locales/en/app.json`',
      },
      {
        file: 'docs/guides/translations.md',
        replace: '(`todoList` for `todo-list`)',
        with: '(`userProfile` for `user-profile`)',
      },
      {
        file: 'docs/guides/start-your-own-app.md',
        replace: '2. Write your first feature',
        with: '1. Write your first feature',
      },
      {
        file: 'docs/guides/start-your-own-app.md',
        replace: '3. Run `npm run check` often',
        with: '2. Run `npm run check` often',
      },
      {
        file: 'docs/reference/verifications.md',
        replace: '`test/unit/domains/todos/shared/features/todos/lib/normalizeTitle.test.ts`',
        with: 'in `test/unit/`, at the path of its source',
      },
      {
        file: 'docs/reference/verifications.md',
        replace:
          '`test/unit/domains/todos/features/todo-list/components/presenters/TodoInput.test.tsx`',
        with: 'in `test/unit/`, at the path of the presenter',
      },
      {
        file: 'docs/concepts/architecture.md',
        replace: readText('frontend/architecture-md-replace.txt'),
        with: '',
      },
      {
        file: 'docs/concepts/architecture.md',
        dropLines: 'Renaming a task is a sub-feature of the list',
      },
      {
        file: 'docs/concepts/architecture.md',
        replace: readText('frontend/architecture-md-replace-2.txt'),
        with: readText('frontend/architecture-md-with.txt'),
      },
    ],
    overlay: 'skeleton',
  },
];

const MOCKS_ENTRY_SENTENCE =
  'knip reads `test/support/mocks/` as entries, because the tests load a double by a string.';

const MOCKS_ENTRY_ADVICE = readText('frontend/mocks-entry-advice.txt');

const DOUBLE_ROWS: FileEdit[] = [
  { file: 'docs/reference/verifications.md', dropLines: '| Component with a double |' },
  { file: 'docs/reference/verifications.md', dropLines: '| Integration |' },
];

function withoutDoubles(
  when: StackChange['when'],
  pointer: string,
  dropsMocks = false,
): StackChange[] {
  const dropped = dropsMocks
    ? { discard: ['test/support/mocks'], removeKnipEntries: [FRONTEND_MOCKS_ENTRY] }
    : {};
  const advice = {
    file: 'docs/reference/verifications.md',
    replace: MOCKS_ENTRY_SENTENCE,
    with: MOCKS_ENTRY_ADVICE,
  };
  return [
    {
      when,
      ...dropped,
      edits: [{ file: 'AGENTS.md', replace: pointer, with: '' }, advice],
    },
    { when: { ...when, 'component-tests': true }, edits: DOUBLE_ROWS },
  ];
}

export const WEB_STATS_CONTAINER_TESTS = [
  'test/unit/domains/todos/features/todo-stats/components/TodoStatsContainer.test.tsx',
  'test/integration/domains/todos/features/todo-stats/components/TodoStatsContainer.test.tsx',
];

const WEB_DOUBLE_POINTER = ' (see `TodoStatsContainer.test.tsx`)';

const NATIVE_DOUBLE_POINTER = ' (see `useTodoList.test.ts`)';

const WITHOUT_DOUBLES = [{ example: false }, { 'server-state': true, example: true }];

const WITHOUT_COMPONENT_TESTS = { 'component-tests': false, 'server-state': false, example: true };

export const WEB_NO_DOUBLES: StackChange[] = [
  ...WITHOUT_DOUBLES.flatMap((when) => withoutDoubles(when, WEB_DOUBLE_POINTER)),
  ...withoutDoubles(WITHOUT_COMPONENT_TESTS, WEB_DOUBLE_POINTER, true),
];

export const NATIVE_NO_DOUBLES: StackChange[] = [
  ...WITHOUT_DOUBLES.flatMap((when) => withoutDoubles(when, NATIVE_DOUBLE_POINTER)),
  ...withoutDoubles(WITHOUT_COMPONENT_TESTS, NATIVE_DOUBLE_POINTER, true),
];

export const FRONTEND_TAILWIND: StackChange[] = [
  {
    when: { styling: 'tailwind' },
    overlay: 'tailwind',
    edits: [
      {
        file: 'knip.json',
        replace: '"src/**/*.{ts,tsx}!"',
        with: '"src/**/*.{ts,tsx,css}!"',
      },
      {
        file: 'oxlint.config.ts',
        after: '{{presetImport}}\n',
        insert: "import { tailwindConfig } from '@brutalway/oxlint-config-tailwind';\n",
      },
      {
        file: 'oxlint.config.ts',
        replace: ', {{preset}}',
        with: ', {{preset}}, tailwindConfig',
      },
      {
        file: 'package.json',
        replace: '"prettier": "@brutalway/prettier-config"',
        with: '"prettier": "@brutalway/prettier-config/tailwind"',
      },
      {
        file: 'README.md',
        replace: 'easy to swap: the tokens are at the top of `src/app/globals.css`.',
        with: readText('frontend/readme-md-with.txt'),
      },
      {
        file: 'docs/reference/verifications.md',
        before: '## Dependencies',
        insert: TAILWIND_DOC,
      },
      { file: 'docs/reference/verifications.md', dropSection: '## Styles' },
      { file: 'package.json', replace: STYLELINT_SETTINGS, with: '' },
    ],
    removeScripts: ['styles'],
    removeDependencies: ['stylelint', '@brutalway/stylelint-config'],
    addDevDependencies: {
      '@brutalway/oxlint-config-tailwind': '0.1.7',
      '@brutalway/prettier-config': '0.3.0',
      'prettier-plugin-tailwindcss': '0.8.1',
      tailwindcss: '4.3.5',
    },
  },
];

export const FRONTEND_UI_AND_STYLING: StackChange[] = [
  {
    when: { styling: 'tailwind', example: true },
    remove: [
      'src/domains/todos/features/todo-list/todo-list.css',
      'src/domains/todos/features/todo-stats/todo-stats.css',
    ],
    overlay: 'tailwind-example',
  },
  {
    when: { styling: 'tailwind', example: false },
    overlay: 'tailwind-skeleton',
  },
  {
    when: { ui: 'shadcn' },
    overlay: 'shadcn',
    edits: [
      {
        file: 'src/app/globals.css',
        replace: '  --shadow-hard-sm: 4px 4px 0 var(--color-ink);\n}',
        with: SHADCN_THEME,
      },
      { file: 'src/app/globals.css', before: '  :focus-visible {', insert: SHADCN_SLOTS },
      {
        file: 'src/app/globals.css',
        replace: "@import 'tailwindcss';\n",
        with: "@import 'tailwindcss';\n\n@custom-variant dark (&:where(.dark, .dark *));\n",
      },
      {
        file: '{{aliasFile}}',
        replace: `alias: [${SRC_ALIAS}],`,
        with: fillText('frontend/third-party-alias.txt', { srcAlias: SRC_ALIAS }),
      },
      {
        file: 'tsconfig.json',
        replace: readText('frontend/tsconfig-json-replace.txt'),
        with: readText('frontend/tsconfig-json-with.txt'),
      },
      { file: 'tsconfig.app.json', before: '  "include": [', insert: THIRD_PARTY_REFERENCES },
      { file: 'tsconfig.test.json', before: '  "include": [', insert: THIRD_PARTY_REFERENCES },
      {
        file: 'package.json',
        replace: 'tsc -p tsconfig.app.json && tsc -p tsconfig.test.json"',
        with: 'tsc -b tsconfig.app.json tsconfig.test.json"',
      },
      { file: '.prettierignore', before: 'dist\n', insert: 'components.json\n' },
      { file: '.prettierignore', after: 'test-results\n', insert: 'third-party\n' },
      {
        file: 'knip.json',
        replace: '"entry": ["i18next.config.ts", ',
        with: '"entry": ["i18next.config.ts", "third-party/**/*.{ts,tsx}!", ',
      },
      {
        file: 'knip.json',
        replace: '"ignoreDependencies": [\n    "@swc/core",\n',
        with: '"ignoreDependencies": [\n    "@swc/core",\n    "shadcn",\n',
      },
      {
        file: 'oxlint.config.ts',
        replace: 'ignorePatterns: [{{ignorePatterns}}]',
        with: "ignorePatterns: [{{ignorePatterns}}, 'third-party']",
      },
      {
        file: 'package.json',
        replace: '"pathPrefixes": [\n      "src/",',
        with: '"pathPrefixes": [\n      "src/",\n      "third-party/",',
      },
      {
        file: 'package.json',
        replace: '"docLinks": {',
        with: `${THIRD_PARTY_CHECK_REPO}\n  "docLinks": {`,
      },
      { file: 'README.md', before: '## Documentation', insert: SHADCN_README },
      {
        file: 'docs/reference/verifications.md',
        before: '## Lint',
        insert: SHADCN_TYPESCRIPT_DOC,
      },
      {
        file: 'docs/reference/verifications.md',
        before: '## Tests',
        insert: SHADCN_VERIFICATIONS_DOC,
      },
      {
        file: '.dependency-cruiser.cjs',
        replace: "extends: '@brutalway/dependency-cruiser-config/layers'",
        with: "extends: '@brutalway/dependency-cruiser-config/shadcn'",
      },
      {
        file: 'package.json',
        replace: 'err-long src \\"@(test)\\"',
        with: 'err-long src \\"@(test)\\" \\"@(third-party)\\"',
      },
      {
        file: 'oxlint.config.ts',
        after: '{{presetImport}}\n',
        insert: "import { shadcnConfig } from '@brutalway/oxlint-config-shadcn';\n",
      },
      {
        file: 'oxlint.config.ts',
        replace: ', {{preset}}',
        with: ', {{preset}}, shadcnConfig',
      },
      {
        file: 'docs/reference/verifications.md',
        after: readText('frontend/verifications-md-after.txt'),
        insert: SHADCN_LINT_DOC,
      },
      {
        file: 'docs/reference/verifications.md',
        after: '- a store lives at the root or in the `stores/` folder of its level\n',
        insert: readText('frontend/verifications-md-insert.txt'),
      },
    ],
    addDependencies: SHADCN_DEPENDENCIES,
    addDevDependencies: {
      '@brutalway/oxlint-config-shadcn': '0.2.4',
      '@brutalway/tsconfig': '0.4.0',
      shadcn: SHADCN_VERSION,
    },
  },
  {
    when: { ui: 'shadcn', example: true },
    overlay: 'shadcn-example',
  },
  {
    when: { ui: 'shadcn', ci: true },
    edits: [
      {
        file: '.github/workflows/ci.yml',
        before: '      - run: npm run build',
        insert: SHADCN_DRIFT_STEP,
      },
      {
        file: 'docs/reference/verifications.md',
        replace: 'hand-written code goes in `src/`.\n',
        with: `hand-written code goes in \`src/\`.${SHADCN_DRIFT_DOC}`,
      },
      {
        file: 'docs/reference/commands.md',
        replace: 'runs `check`, `test` and `build` in one job',
        with: readText('frontend/commands-md-with.txt'),
      },
    ],
  },
  {
    when: { ui: 'shadcn', 'claude-hook': true },
    edits: [
      {
        file: '.claude/settings.json',
        replace: '"hooks": {\n    "PostToolUse": [',
        with: `"hooks": {\n${VENDORED_PRE_TOOL_USE}    "PostToolUse": [`,
      },
      {
        file: '.claude/settings.json',
        replace: 'brutal-agent-hook --tree src',
        with: 'brutal-agent-hook --tree src --vendored third-party',
      },
      {
        file: 'docs/guides/work-with-an-agent.md',
        replace: readText('frontend/work-with-an-agent-md-replace.txt'),
        with: readText('frontend/work-with-an-agent-md-with.txt'),
      },
    ],
  },
  {
    when: { styling: 'css-modules' },
    overlay: 'css-modules',
    edits: [
      {
        file: 'package.json',
        replace: '"typecheck": "i18next-cli types --quiet && tsc -p',
        with: '"typecheck": "i18next-cli types --quiet && npm run css-types && tsc -p',
      },
      {
        file: 'package.json',
        after: readText('frontend/package-json-after.txt'),
        insert: `    "css-types": "${CSS_MODULES_TYPES}",\n`,
      },
      {
        file: 'package.json',
        replace: '"prepare": "git config core.hooksPath .githooks && i18next-cli types --quiet"',
        with: readText('frontend/package-json-with.txt'),
      },
      {
        file: 'README.md',
        replace: 'easy to swap: the tokens are at the top of `src/app/globals.css`.',
        with: readText('frontend/readme-md-with-2.txt'),
      },
      {
        file: 'docs/reference/verifications.md',
        before: '## Dependencies',
        insert: CSS_MODULES_DOC,
      },
      {
        file: 'docs/reference/verifications.md',
        replace: 'It also rejects two CSS files outside a `styles/` folder.',
        with: readText('frontend/verifications-md-with.txt'),
      },
    ],
    addDevDependencies: { 'happy-css-modules': '5.0.2' },
  },
  {
    when: { styling: 'css-modules', example: true },
    remove: [
      'src/domains/todos/features/todo-list/todo-list.css',
      'src/domains/todos/features/todo-stats/todo-stats.css',
    ],
    overlay: 'css-modules-example',
  },
  {
    when: { styling: 'css-modules', example: false },
    overlay: 'css-modules-skeleton',
  },
];

export const FRONTEND_FORMS: StackChange[] = [
  {
    when: { forms: true },
    edits: [
      {
        file: 'oxlint.config.ts',
        after: '{{presetImport}}\n',
        insert: "import { reactHookFormConfig } from '@brutalway/oxlint-config-react-hook-form';\n",
      },
      {
        file: 'oxlint.config.ts',
        replace: ', {{preset}}',
        with: ', {{preset}}, reactHookFormConfig',
      },
      {
        file: 'docs/reference/verifications.md',
        after: '{{testsLintLine}}\n',
        insert: FORMS_LINT_DOC,
      },
    ],
    addDependencies: {
      '@hookform/resolvers': '7.0.10',
      'react-hook-form': '7.92.0',
      zod: '4.6.7',
    },
    addDevDependencies: { '@brutalway/oxlint-config-react-hook-form': '0.2.4' },
  },
];

export const FORMS_SCHEMAS_IN_TITLE_FORM: Pick<StackChange, 'overlay' | 'edits'> = {
  overlay: 'forms-schemas',
  edits: [
    {
      file: 'src/domains/todos/features/todo-list/shared/features/title-form/useTitleForm.ts',
      replace: "'@/domains/todos/shared/features/todos/TodosSchemas.ts'",
      with: "'@/domains/todos/features/todo-list/shared/features/title-form/TodosSchemas.ts'",
    },
  ],
};

export const FRONTEND_FORMS_EXAMPLE: StackChange[] = [
  {
    when: { forms: true, example: false },
    edits: [
      {
        file: 'knip.json',
        replace: '"ignoreDependencies": [\n    "@swc/core",\n',
        with: readText('frontend/knip-json-with.txt'),
      },
    ],
  },
  {
    when: { forms: true, example: true },
    overlay: 'forms-example',
    edits: [
      {
        file: 'src/domains/todos/shared/features/todos/TodosConfig.ts',
        after: "export const TODO_FILTERS = ['all', 'active', 'completed'] as const;\n",
        insert: "\nexport const TITLE_ERRORS = ['blankTitle', 'longTitle'] as const;\n",
      },
      {
        file: 'src/domains/todos/features/todo-list/locales/en/todoList.json',
        replace: '"blankTitle": "The title is blank"',
        with: readText('frontend/todo-list-json-with.txt'),
      },
    ],
  },
];

const FRONTEND_I18N_STYLING: StackChange[] = [
  {
    when: { i18n: 'en-fr', styling: 'css-modules' },
    remove: ['src/features/language-switch/language-switch.css'],
    overlay: 'i18n-css-modules',
  },
  {
    when: { i18n: 'en-fr', styling: 'tailwind' },
    remove: ['src/features/language-switch/language-switch.css'],
    overlay: 'i18n-tailwind',
  },
  {
    when: { i18n: 'en-fr', ui: 'shadcn' },
    overlay: 'i18n-shadcn',
  },
];

export const FRONTEND_I18N_FORMS: StackChange[] = [
  {
    when: { i18n: 'en-fr', example: true, forms: true },
    edits: [
      {
        file: 'src/domains/todos/features/todo-list/locales/fr/todoList.json',
        replace: '"blankTitle": "Le titre est vide"',
        with: readText('frontend/todo-list-json-with-2.txt'),
      },
    ],
  },
];

const FRONTEND_I18N_E2E_AND_COVERAGE: StackChange[] = [
  {
    when: { i18n: 'en-fr', example: true, e2e: true },
    overlay: 'i18n-e2e',
    edits: [
      {
        file: 'docs/reference/verifications.md',
        replace: 'and renaming.',
        with: readText('frontend/verifications-md-with-2.txt'),
      },
    ],
  },
  {
    when: { coverage: true },
    edits: [
      {
        file: 'vitest.config.ts',
        after: "      setupFiles: ['vitest.setup.ts'],\n",
        insert: COVERAGE_CONFIG,
      },
      {
        file: 'package.json',
        replace: '"test": "vitest run",',
        with: '"test": "vitest run --coverage",',
      },
      { file: '.gitignore', after: 'test-results\n', insert: 'coverage\n' },
      { file: '.prettierignore', after: 'test-results\n', insert: 'coverage\n' },
      {
        file: 'docs/reference/verifications.md',
        before: 'Before keeping a test,',
        insert: COVERAGE_DOC,
      },
      {
        file: 'docs/reference/commands.md',
        replace: 'Vitest: unit tests in Node, component tests in headless Chromium',
        with: 'Vitest: unit tests in Node, component tests in headless Chromium, 90 % coverage',
      },
    ],
    addDevDependencies: { '@vitest/coverage-v8': '5.1.2' },
  },
  {
    when: { i18n: 'en-fr', 'component-tests': true },
    overlay: 'i18n-component-tests',
  },
  {
    when: { example: false, e2e: true },
    remove: ['test/e2e/todos.spec.ts'],
    edits: [
      {
        file: 'docs/reference/verifications.md',
        replace: readText('frontend/verifications-md-replace.txt'),
        with: '',
      },
    ],
  },
  {
    when: { example: false, 'component-tests': true },
    edits: [PRESENTER_TEST_EXAMPLE],
  },
];

export const FRONTEND_SKELETON_ZUSTAND: StackChange[] = [
  {
    when: { example: false, zustand: true },
    edits: [
      {
        file: 'knip.json',
        replace: '"ignoreDependencies": [\n    "@swc/core",\n',
        with: '"ignoreDependencies": [\n    "@swc/core",\n    "zustand",\n',
      },
    ],
  },
];

const FRONTEND_SKELETON_COMPONENT_TESTS: StackChange[] = [
  {
    when: { example: false, 'component-tests': true },
    edits: [
      {
        file: 'knip.json',
        replace: '"ignoreDependencies": [\n    "@swc/core",\n',
        with: '"ignoreDependencies": [\n    "@swc/core",\n    "vitest-browser-react",\n',
      },
    ],
  },
];

export const FRONTEND_I18N_AND_TESTS: StackChange[] = [
  ...frontendI18nLocales(WEB_I18N_CONFIG),
  ...FRONTEND_I18N_STYLING,
  ...FRONTEND_I18N_FORMS,
  ...FRONTEND_I18N_E2E_AND_COVERAGE,
  ...FRONTEND_SKELETON_ZUSTAND,
  ...FRONTEND_SKELETON_COMPONENT_TESTS,
];

export const FRONTEND_NO_ZUSTAND: StackChange[] = [
  {
    when: { zustand: false },
    edits: [
      { file: 'docs/concepts/architecture.md', dropSection: '## Store, actions and selectors' },
    ],
    removeDependencies: ['zustand'],
  },
];

export const FRONTEND_TEST_SWITCHES: StackChange[] = [
  {
    when: { 'component-tests': false, example: true },
    remove: ['test/unit/**/*.test.tsx'],
    discard: ['test/integration/**/*.test.tsx'],
  },
  {
    when: { 'component-tests': false },
    edits: [
      {
        file: 'vitest.config.ts',
        replace: "import { playwright } from '@vitest/browser-playwright';\n",
        with: '',
      },
      {
        file: 'vitest.config.ts',
        replace: `      projects: [\n${UNIT_PROJECT}${COMPONENT_PROJECT}      ],\n`,
        with: `      projects: [\n${UNIT_PROJECT}      ],\n`,
      },
      { file: 'tsconfig.test.json', replace: ', "@vitest/browser-playwright"]', with: ']' },
      {
        file: 'docs/reference/commands.md',
        replace: 'Vitest: unit tests in Node, component tests in headless Chromium',
        with: 'Vitest unit tests, in Node',
      },
      { file: 'docs/reference/verifications.md', dropLines: '| Component |' },
      { file: 'docs/reference/verifications.md', dropLines: '| Component with a double |' },
      { file: 'docs/reference/verifications.md', dropLines: '| Integration |' },
      PRESENTER_TEST_EXAMPLE,
      {
        file: 'docs/reference/verifications.md',
        replace: readText('frontend/verifications-md-replace-2.txt'),
        with: '',
      },
    ],
    removeScripts: ['test:component'],
    removeDependencies: ['@vitest/browser-playwright', 'playwright', 'vitest-browser-react'],
  },
  {
    when: { 'component-tests': false, ci: true },
    edits: [
      {
        file: '.github/workflows/ci.yml',
        replace: `      - run: npm ci\n${CHROMIUM_LINE}      - run: npm run check`,
        with: '      - run: npm ci\n      - run: npm run check',
      },
    ],
  },
  {
    when: { e2e: false },
    remove: ['test/e2e', 'playwright.config.ts'],
    edits: [
      {
        file: 'package.json',
        replace: '{{lint}}',
        with: '{{lintWithoutE2e}}',
      },
      { file: 'tsconfig.test.json', replace: '    "playwright.config.ts",\n', with: '' },
      {
        file: 'tsconfig.test.json',
        replace: '"@test-e2e/*": ["./test/e2e/*"],\n      ',
        with: '',
      },
      {
        file: 'oxlint.config.ts',
        replace: "'No relative imports: use an alias (@/, @test-support/ or @test-e2e/).',",
        with: "'No relative imports: use an alias (@/ or @test-support/).',",
      },
      { file: 'docs/reference/commands.md', dropLines: '| `npm run e2e` |' },
      {
        file: 'docs/reference/verifications.md',
        replace: " That last one is why `playwright.config.ts` reads `process.env['CI']`.",
        with: '',
      },
      {
        file: 'docs/reference/verifications.md',
        replace: 'on tests, e2e and configs',
        with: 'on tests and configs',
      },
      {
        file: 'docs/reference/verifications.md',
        replace: ', `@test-e2e/` in `test/e2e/`',
        with: '',
      },
      { file: 'docs/reference/verifications.md', dropLines: '| E2e |' },
      { file: 'docs/reference/verifications.md', dropLines: 'The specs import `test`' },
    ],
    removeScripts: ['e2e'],
    removeDependencies: [
      '@playwright/test',
      '@axe-core/playwright',
      '@brutalway/playwright-fixtures',
    ],
  },
];

export const FRONTEND_E2E_AND_REPOSITORY: StackChange[] = [
  {
    when: { e2e: false, example: true },
    edits: [
      {
        file: 'docs/guides/start-your-own-app.md',
        replace: readText('frontend/start-your-own-app-md-replace.txt'),
        with: '.',
      },
    ],
  },
  {
    when: { e2e: false, ci: true },
    edits: [
      { file: '.github/workflows/ci.yml', replace: E2E_JOB, with: '' },
      {
        file: 'docs/reference/commands.md',
        replace: ' in one job and `e2e` in another.',
        with: '.',
      },
    ],
  },
  {
    when: { e2e: false, 'component-tests': true },
    addDevDependencies: { playwright: '1.65.2' },
    edits: [
      {
        file: 'docs/reference/verifications.md',
        replace: CHROMIUM_DOC,
        with: readText('frontend/verifications-md-with-3.txt'),
      },
      {
        file: 'docs/reference/verifications.md',
        replace: ', and e2e covers the flow.',
        with: '.',
      },
    ],
  },
  {
    when: { e2e: true, 'component-tests': false },
    edits: [
      {
        file: 'docs/reference/verifications.md',
        replace: CHROMIUM_DOC,
        with: 'E2e needs headless Chromium: `npx playwright install --only-shell chromium`.',
      },
    ],
  },
  {
    when: { e2e: false, 'component-tests': false },
    edits: [
      { file: 'docs/reference/verifications.md', replace: ` ${CHROMIUM_DOC}`, with: '' },
      { file: 'README.md', dropLines: 'npx playwright install' },
    ],
  },
  {
    when: { 'claude-hook': false },
    remove: ['.claude', 'docs/guides/work-with-an-agent.md'],
    edits: [
      { file: 'knip.json', replace: '    "@brutalway/agent-hook",\n', with: '' },
      { file: 'README.md', dropLines: 'docs/guides/work-with-an-agent.md' },
    ],
    removeDependencies: ['@brutalway/agent-hook'],
  },
  {
    when: { ci: false },
    remove: ['.github'],
    edits: [
      { file: 'docs/reference/commands.md', dropLines: 'CI (`.github/workflows/ci.yml`)' },
      {
        file: 'docs/reference/verifications.md',
        replace: 'runs locally, in the pre-commit hook and in CI.',
        with: 'runs locally and in the pre-commit hook.',
      },
    ],
  },
];

export const FRONTEND_COMPILER: StackChange[] = [
  {
    when: { styling: 'css-modules' },
    edits: [
      {
        file: 'tsconfig.app.json',
        replace: '"@/*": ["./src/*"]',
        with: '"@/*": ["./src/*", "./node_modules/.cache/css-modules/src/*"]',
      },
      {
        file: 'tsconfig.test.json',
        replace: '"@/*": ["./src/*"]',
        with: '"@/*": ["./src/*", "./node_modules/.cache/css-modules/src/*"]',
      },
    ],
  },
  {
    when: { 'react-compiler': true },
    edits: [
      {
        file: 'oxlint.config.ts',
        replace: '      {\n        patterns: [\n',
        with: REACT_COMPILER_LINT,
      },
    ],
  },
];

export const FRONTEND_ANALYTICS: StackChange[] = [
  {
    when: { analytics: 'module' },
    overlay: 'analytics-module',
    edits: [{ file: 'README.md', before: '## Documentation', insert: ANALYTICS_MODULE_README }],
  },
  {
    when: { analytics: 'posthog' },
    overlay: 'analytics-posthog',
    edits: [
      {
        file: '{{cspFile}}',
        replace: `"connect-src 'self'",`,
        with: `"connect-src 'self' https://*.posthog.com",`,
      },
    ],
    addDependencies: { 'posthog-js': '1.457.5' },
  },
];

export const FRONTEND_ANALYTICS_AND_AGENTS: StackChange[] = [
  {
    when: { analytics: 'module', example: true },
    edits: [
      {
        file: 'src/domains/todos/features/todo-list/components/TodoListLayout.tsx',
        after: "import { useTodoList } from '@/domains/todos/features/todo-list/useTodoList.ts';\n",
        insert:
          "import { analyticsTracker } from '@/shared/features/analytics/analyticsTracker.ts';\n",
      },
      {
        file: 'src/domains/todos/features/todo-list/components/TodoListLayout.tsx',
        after: '= useTodoList();\n',
        insert: ANALYTICS_LAYOUT_FUNCTION,
      },
      {
        file: 'src/domains/todos/features/todo-list/components/TodoListLayout.tsx',
        replace: 'onAdd={list.add}',
        with: 'onAdd={addTodo}',
      },
    ],
  },
  {
    when: { analytics: 'posthog', example: true },
    edits: [
      {
        file: 'src/domains/todos/features/todo-list/components/TodoListLayout.tsx',
        after: "import { useTodoList } from '@/domains/todos/features/todo-list/useTodoList.ts';\n",
        insert:
          "import { analyticsTracker } from '@/shared/features/analytics/analyticsTracker.ts';\n",
      },
      {
        file: 'src/domains/todos/features/todo-list/components/TodoListLayout.tsx',
        after: '= useTodoList();\n',
        insert: ANALYTICS_LAYOUT_FUNCTION,
      },
      {
        file: 'src/domains/todos/features/todo-list/components/TodoListLayout.tsx',
        replace: 'onAdd={list.add}',
        with: 'onAdd={addTodo}',
      },
    ],
  },
  {
    when: { styling: 'tailwind' },
    edits: [
      {
        file: 'AGENTS.md',
        replace: readText('frontend/agents-md-replace.txt'),
        with: readText('frontend/agents-md-with.txt'),
      },
    ],
  },
  {
    when: { styling: 'css-modules' },
    edits: [
      {
        file: 'AGENTS.md',
        replace: readText('frontend/agents-md-replace.txt'),
        with: readText('frontend/agents-md-with-2.txt'),
      },
    ],
  },
  {
    when: { ui: 'shadcn' },
    edits: [
      {
        file: 'AGENTS.md',
        before: '- No comments,',
        insert: readText('frontend/agents-md-insert.txt'),
      },
    ],
  },
];

export const FRONTEND_AGENTS: StackChange[] = [
  {
    when: { forms: true },
    edits: [
      {
        file: 'AGENTS.md',
        before: '- No comments,',
        insert: '- A form validates through its Zod schema and `zodResolver`, nowhere else.\n',
      },
    ],
  },
  {
    when: { i18n: 'en-fr' },
    edits: [
      {
        file: 'AGENTS.md',
        before: '- No comments,',
        insert:
          '- Every key exists in English and in French, `npm run messages` fails otherwise.\n',
      },
    ],
  },
  {
    when: { 'react-compiler': true },
    edits: [
      {
        file: 'AGENTS.md',
        before: '- No comments,',
        insert: readText('frontend/agents-md-insert-2.txt'),
      },
    ],
  },
  {
    when: { analytics: 'module' },
    edits: [
      {
        file: 'AGENTS.md',
        before: '- No comments,',
        insert: ANALYTICS_EVENTS_LINE,
      },
    ],
  },
  {
    when: { analytics: 'posthog' },
    edits: [
      {
        file: 'AGENTS.md',
        before: '- No comments,',
        insert: ANALYTICS_EVENTS_LINE,
      },
    ],
  },
];

const FRONTEND_THEME: StackChange[] = [
  {
    when: { 'dark-theme': true, styling: 'css' },
    edits: [
      { file: 'src/app/globals.css', replace: '  color-scheme: light;\n}\n', with: DARK_TOKENS },
    ],
  },
  {
    when: { 'dark-theme': true, styling: 'css-modules' },
    edits: [
      { file: 'src/app/globals.css', replace: '  color-scheme: light;\n}\n', with: DARK_TOKENS },
    ],
  },
  {
    when: { 'dark-theme': true, styling: 'tailwind' },
    edits: [
      {
        file: 'src/app/globals.css',
        replace: '  html {\n    color-scheme: light;\n  }',
        with: DARK_TAILWIND_TOKENS,
      },
    ],
  },
  {
    when: { 'dark-theme': true },
    edits: [
      { file: 'README.md', before: 'Part of [brutalway]', insert: DARK_THEME_README },
      {
        file: 'AGENTS.md',
        before: '- No comments,',
        insert: readText('frontend/agents-md-insert-3.txt'),
      },
    ],
  },
  {
    when: { 'dark-theme': true, e2e: true, example: true },
    overlay: 'dark-theme-e2e-example',
  },
  {
    when: { 'dark-theme': true, e2e: true, example: false },
    overlay: 'dark-theme-e2e',
  },
  {
    when: { e2e: false },
    edits: [
      {
        file: 'AGENTS.md',
        replace: 'Then run `npm test`, and `npm run e2e` when the change shows on screen.',
        with: 'Then run `npm test`.',
      },
    ],
  },
  {
    when: { ui: 'shadcn' },
    edits: [
      {
        file: 'tsconfig.app.json',
        replace: '"@/*": ["./src/*"]',
        with: '"@/*": ["./src/*"],\n      "@third-party/*": ["./third-party/*"]',
      },
      {
        file: 'tsconfig.test.json',
        replace: '"@/*": ["./src/*"]',
        with: '"@/*": ["./src/*"],\n      "@third-party/*": ["./third-party/*"]',
      },
    ],
  },
];

export const FRONTEND_AGENTS_AND_THEME: StackChange[] = [...FRONTEND_AGENTS, ...FRONTEND_THEME];

export const FRONTEND_SERVER_STATE: StackChange[] = [
  {
    when: { 'server-state': true },
    overlay: 'server-state',
    edits: [
      {
        file: 'oxlint.config.ts',
        after: '{{presetImport}}\n',
        insert: "import { tanstackQueryConfig } from '@brutalway/oxlint-config-tanstack-query';\n",
      },
      {
        file: 'oxlint.config.ts',
        replace: ', {{preset}}',
        with: ', {{preset}}, tanstackQueryConfig',
      },
      {
        file: 'docs/reference/verifications.md',
        after: '{{testsLintLine}}\n',
        insert: SERVER_STATE_LINT_DOC,
      },
      {
        file: 'docs/reference/verifications.md',
        after: '- a presenter imports no orchestrator\n',
        insert:
          '- a store imports no `xClient.ts`, no `xKeys.ts` and no hook: it only holds UI state\n',
      },
      {
        file: 'docs/concepts/architecture.md',
        before: '## Sub-features',
        insert: SERVER_STATE_ARCHITECTURE,
      },
    ],
    addDependencies: { '@tanstack/react-query': '5.108.4' },
    addDevDependencies: { '@brutalway/oxlint-config-tanstack-query': '0.2.4' },
  },
];

export const FRONTEND_FORMS_SERVER_STATE: StackChange[] = [
  {
    when: { forms: true, example: true, 'server-state': true },
    edits: [
      {
        file: 'src/domains/todos/shared/features/todos/TodosSchemas.ts',
        replace:
          "import { TODO_FILTERS } from '@/domains/todos/shared/features/todos/TodosConfig.ts';\n",
        with: readText('frontend/todos-schemas-ts-with.txt'),
      },
      {
        file: 'src/domains/todos/shared/features/todos/TodosSchemas.ts',
        after: 'export const ClearedSchema = z.object({ deleted: z.number().int().min(0) });\n',
        insert: readText('frontend/todos-schemas-ts-insert.txt'),
      },
      {
        file: 'src/domains/todos/shared/features/todos/TodosTypes.ts',
        replace: 'import type {\n  TodoFilterSchema,\n  TodoSchema,\n} from',
        with: 'import type {\n  TodoDraftSchema,\n  TodoFilterSchema,\n  TodoSchema,\n} from',
      },
      {
        file: 'src/domains/todos/shared/features/todos/TodosTypes.ts',
        after: 'export type TodoFilter = z.infer<typeof TodoFilterSchema>;\n',
        insert: '\nexport type TodoDraft = z.output<typeof TodoDraftSchema>;\n',
      },
      {
        file: 'src/domains/todos/shared/features/todos/todosClient.ts',
        replace: 'import type {\n  Todo,\n  TodoFilter,\n  TodoUpdate,\n}',
        with: 'import type {\n  Todo,\n  TodoDraft,\n  TodoFilter,\n  TodoUpdate,\n}',
      },
      {
        file: 'src/domains/todos/shared/features/todos/todosClient.ts',
        replace:
          "create: async (title: string) => request(TodoSchema, 'POST', '/todos', { title }),",
        with: "create: async (draft: TodoDraft) => request(TodoSchema, 'POST', '/todos', draft),",
      },
      {
        file: 'src/domains/todos/features/todo-list/useTodoList.ts',
        replace: readText('frontend/use-todo-list-ts-replace.txt'),
        with: readText('frontend/use-todo-list-ts-with.txt'),
      },
    ],
  },
];

export const FRONTEND_COMPILER_EXAMPLE: StackChange[] = [
  {
    when: { 'react-compiler': true, example: true, 'server-state': false },
    edits: [
      {
        file: 'src/domains/todos/features/todo-list/useTodoList.ts',
        replace: "import { useMemo } from 'react';\n",
        with: '',
      },
      {
        file: 'src/domains/todos/features/todo-list/useTodoList.ts',
        replace: readText('frontend/use-todo-list-ts-replace-2.txt'),
        with: 'const todos = selectVisibleTodos({ todos: allTodos, filter });',
      },
    ],
  },
];

export const FRONTEND_SERVER_STATE_AGENTS: StackChange[] = [
  {
    when: { 'server-state': true },
    edits: [
      {
        file: 'AGENTS.md',
        before: '- No comments,',
        insert: readText('frontend/agents-md-insert-4.txt'),
      },
    ],
  },
];
