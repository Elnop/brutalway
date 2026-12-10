import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const CLI = fileURLToPath(import.meta.resolve('#src/cli.ts'));
const PACKAGE_ROOT = join(import.meta.dirname, '..', '..');
const SHOW_CURSOR = '\u001B[?25h';
const HIDE_CURSOR = '\u001B[?25l';

const USAGE = `Usage: npm create brutal [dir] -- [flags]

  --stack <id>       vite, next, react-native, fastify, package
  --preset <file>    JSON file with stack, options, git and install
  --yes, -y          take the default of every question left
  --no-git           skip git init (the pre-commit hook is dropped)
  --no-install       skip npm install
  --local            copy the templates from this brutal checkout

Each stack option has a flag. A yes/no option takes --<option> or --no-<option>,
an option with several values takes --<option> <value>.

In a project made with create-brutal:

  npx create-brutal@latest update [--to <version>] [--set <option>=<value>]
      merge what changed in the template since the project was made
  npx create-brutal@latest update --from <version> --stack <id> [--set ...]
      the same for a project made before .brutalway.json existed
  npx create-brutal@latest check
      exit with 1 when a newer version changes the project

vite
  --level permissive|rigorous|brutal   default: brutal
  --[no-]example                       default: yes
  --[no-]zustand                       default: yes
  --styling css|css-modules|tailwind   default: css
  --ui none|shadcn                     default: none
  --[no-]dark-theme                    default: no
  --[no-]server-state                  default: no
  --[no-]forms                         default: no
  --i18n none|en|en-fr                 default: en, none with --level permissive|rigorous
  --[no-]react-compiler                default: no
  --analytics none|module|posthog      default: none
  --[no-]unit-tests                    default: yes
  --[no-]component-tests               default: yes
  --[no-]coverage                      default: no
  --[no-]e2e                           default: yes
  --[no-]claude-hook                   default: yes
  --[no-]ci                            default: yes
  --package-manager npm|pnpm           default: npm

next
  --level permissive|rigorous|brutal   default: brutal
  --[no-]example                       default: yes
  --[no-]zustand                       default: yes
  --styling css|css-modules|tailwind   default: css
  --ui none|shadcn                     default: none
  --[no-]dark-theme                    default: no
  --[no-]server-state                  default: no
  --[no-]forms                         default: no
  --i18n none|en|en-fr                 default: en, none with --level permissive|rigorous
  --[no-]react-compiler                default: no
  --analytics none|module|posthog      default: none
  --[no-]unit-tests                    default: yes
  --[no-]component-tests               default: yes
  --[no-]coverage                      default: no
  --[no-]e2e                           default: yes
  --[no-]claude-hook                   default: yes
  --[no-]ci                            default: yes
  --package-manager npm|pnpm           default: npm

react-native
  --level permissive|rigorous|brutal   default: brutal
  --[no-]example                       default: yes
  --[no-]zustand                       default: yes
  --[no-]dark-theme                    default: no
  --[no-]server-state                  default: no
  --[no-]forms                         default: no
  --i18n none|en|en-fr                 default: en, none with --level permissive|rigorous
  --[no-]react-compiler                default: no
  --analytics none|module|posthog      default: none
  --[no-]unit-tests                    default: yes
  --[no-]component-tests               default: yes
  --[no-]coverage                      default: no
  --[no-]expo-go                       default: no
  --[no-]claude-hook                   default: yes
  --[no-]ci                            default: yes
  --package-manager npm|pnpm           default: npm

fastify
  --level permissive|rigorous|brutal   default: brutal
  --[no-]example                       default: yes
  --[no-]swagger                       default: yes
  --[no-]database                      default: yes
  --[no-]unit-tests                    default: yes
  --[no-]claude-hook                   default: yes
  --[no-]ci                            default: yes
  --package-manager npm|pnpm           default: npm

package
  --level permissive|rigorous|brutal   default: brutal
  --[no-]example                       default: yes
  --[no-]bin                           default: yes
  --[no-]release                       default: yes
  --[no-]unit-tests                    default: yes
  --[no-]claude-hook                   default: yes
  --[no-]ci                            default: yes
  --package-manager npm|pnpm           default: npm
`;

const CREATED_WITHOUT_GIT = `┌  create-brutal
${HIDE_CURSOR}│
◇  Created app
${SHOW_CURSOR}│
◇  Next steps ──────────────────────────────────────╮
│                                                   │
│  cd app                                           │
│  npm install                                      │
│  git init && git config core.hooksPath .githooks  │
│  npm run dev                                      │
│                                                   │
├───────────────────────────────────────────────────╯
│
└  Run npm run check before each commit.

`;

const CREATED_WITH_GIT = `┌  create-brutal
${HIDE_CURSOR}│
◇  Created app
${SHOW_CURSOR}│
◇  Next steps ──╮
│               │
│  cd app       │
│  npm install  │
│  npm run dev  │
│               │
├───────────────╯
│
└  Run npm run check before each commit.

`;

const FAILED_SCREEN = `┌  create-brutal\n${HIDE_CURSOR}│\n▲  Failed\n${SHOW_CURSOR}│\n■  `;
const NO_TEMPLATE_COMMIT =
  'No template commit recorded for fastify: run from a published build or pass --local';
const OFFLINE = ['--local', '--no-git', '--no-install'];

type Run = { status: number | null; stdout: string; stderr: string; cwd: string };

function uncoloredEnv(): NodeJS.ProcessEnv {
  const { FORCE_COLOR: _forced, ...env } = process.env;
  return { ...env, NO_COLOR: '1' };
}

function run(args: string[], prepare: (cwd: string) => void = () => undefined): Run {
  const cwd = mkdtempSync(join(tmpdir(), 'create-brutal-'));
  prepare(cwd);
  const result = spawnSync(process.execPath, [CLI, ...args], {
    cwd,
    encoding: 'utf8',
    env: uncoloredEnv(),
  });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, cwd };
}

function failure(message: string): { status: number; stdout: string; stderr: string } {
  return { status: 1, stdout: `┌  create-brutal\n│\n■  ${message}\n`, stderr: '' };
}

function outcome({ status, stdout, stderr }: Run): {
  status: number | null;
  stdout: string;
  stderr: string;
} {
  return { status, stdout, stderr };
}

type Manifest = {
  name?: string;
  version?: string;
  private?: boolean;
  bin?: Record<string, string>;
  exports?: Record<string, Record<string, string>>;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

function manifest(project: string): Manifest {
  return JSON.parse(readFileSync(join(project, 'package.json'), 'utf8'));
}

describe('create-brutal', () => {
  it('prints the usage with every stack option for --help and -h, and exits with 0', () => {
    assert.deepEqual(outcome(run(['--help'])), { status: 0, stdout: USAGE, stderr: '' });
    assert.deepEqual(outcome(run(['-h'])), { status: 0, stdout: USAGE, stderr: '' });
  });

  it('refuses a missing, badly named or non-empty folder', () => {
    assert.deepEqual(outcome(run(['-y'])), failure('Give a folder name.'));
    assert.deepEqual(
      outcome(run(['Bad_Name', '--stack', 'fastify', '-y'])),
      failure('Use lowercase letters, digits, dots, dashes and underscores.'),
    );
    const notEmpty = run(['app', '--stack', 'fastify', '-y'], (cwd) => {
      mkdirSync(join(cwd, 'app'));
      writeFileSync(join(cwd, 'app', 'file'), '');
    });
    assert.deepEqual(outcome(notEmpty), failure('app is not empty.'));
  });

  it('refuses an unknown stack or flag, a choice without value and conflicting options', () => {
    assert.deepEqual(
      outcome(run(['app', '--stack', 'nope', '-y'])),
      failure('Unknown stack nope. Choose one of: vite, next, react-native, fastify, package'),
    );
    const bogus = run(['app', '--stack', 'fastify', '--bogus', '-y']);
    assert.equal(bogus.status, 1);
    assert.match(bogus.stdout, /Unknown option '--bogus'\. To specify a positional argument/u);
    const ambiguous = run(['app', '--stack', 'vite', '--styling', '-y', '--local']);
    assert.equal(ambiguous.status, 1);
    assert.match(ambiguous.stdout, /Option '--styling' argument is ambiguous\./u);
    assert.match(ambiguous.stdout, /use '--styling=-XYZ'\./u);
    assert.deepEqual(
      outcome(
        run(['app', '--stack', 'vite', '-y', ...OFFLINE, '--styling', 'css', '--ui', 'shadcn']),
      ),
      failure('--styling css cannot be used with --ui shadcn'),
    );
  });

  it('refuses a preset that is not a JSON object', () => {
    const result = run(['app', '--preset', 'preset.json', '-y', '--local'], (cwd) =>
      writeFileSync(join(cwd, 'preset.json'), '[1]'),
    );
    assert.deepEqual(outcome(result), {
      status: 1,
      stdout: '│\n■  preset.json is not a JSON object\n',
      stderr: '',
    });
  });

  it('asks for --local when no template commit is recorded, and leaves no folder behind', () => {
    const result = run(['app', '--stack', 'fastify', '-y', '--no-git', '--no-install']);
    assert.deepEqual(outcome(result), {
      status: 1,
      stdout: `${FAILED_SCREEN}${NO_TEMPLATE_COMMIT}\n`,
      stderr: '',
    });
    assert.equal(existsSync(join(result.cwd, 'app')), false);
  });

  it('creates the fastify project from the local checkout, named after its folder, no hook', () => {
    const result = run(['app', '--stack', 'fastify', '-y', ...OFFLINE]);
    assert.deepEqual(outcome(result), { status: 0, stdout: CREATED_WITHOUT_GIT, stderr: '' });
    const project = join(result.cwd, 'app');
    assert.equal(manifest(project).name, 'app');
    assert.equal(manifest(project).scripts?.['prepare'], undefined);
    assert.equal(existsSync(join(project, '.git')), false);
    const state: unknown = JSON.parse(readFileSync(join(project, '.brutalway.json'), 'utf8'));
    assert.deepEqual(state, {
      schemaVersion: 1,
      createBrutal: manifest(PACKAGE_ROOT).version,
      stack: 'fastify',
      projectName: 'app',
      options: {
        level: 'brutal',
        example: true,
        swagger: true,
        database: true,
        'unit-tests': true,
        'claude-hook': true,
        ci: true,
        'package-manager': 'npm',
      },
    });
    for (const file of [
      'src/server.ts',
      'src/features/database/openDatabase.ts',
      'src/features/http-server/swaggerTheme.css',
      '.github/workflows/ci.yml',
      'src/domains/todos/features/todo-list/todoListRoutes.ts',
    ]) {
      assert.equal(existsSync(join(project, file)), true, file);
    }
  });

  it('runs git init when asked', () => {
    const result = run(['app', '--stack', 'fastify', '-y', '--local', '--no-install']);
    assert.deepEqual(outcome(result), { status: 0, stdout: CREATED_WITH_GIT, stderr: '' });
    assert.equal(existsSync(join(result.cwd, 'app', '.git')), true);
    assert.notEqual(manifest(join(result.cwd, 'app')).scripts?.['prepare'], undefined);
  });

  it('drops what the fastify options turn off', () => {
    const result = run([
      'app',
      '--stack',
      'fastify',
      '-y',
      ...OFFLINE,
      '--no-example',
      '--no-swagger',
      '--no-database',
      '--no-ci',
    ]);
    assert.deepEqual(outcome(result), { status: 0, stdout: CREATED_WITHOUT_GIT, stderr: '' });
    const project = join(result.cwd, 'app');
    for (const file of [
      'src/features/database/openDatabase.ts',
      'src/features/http-server/swaggerTheme.css',
      '.github/workflows/ci.yml',
      'src/domains/todos/features/todo-list/todoListRoutes.ts',
    ]) {
      assert.equal(existsSync(join(project, file)), false, file);
    }
    assert.equal(existsSync(join(project, 'src/features/http-server/createHttpServer.ts')), true);
  });

  it('registers the fastify features in appFeatures.ts, with their doubles and tests', () => {
    const result = run(['app', '--stack', 'fastify', '-y', ...OFFLINE]);
    const project = join(result.cwd, 'app');
    assert.equal(existsSync(join(project, 'src/app/appFeatures.ts')), true);
    assert.equal(existsSync(join(project, 'src/app/AppConfig.ts')), false);
    assert.equal(existsSync(join(project, 'test/support/fakeTodoServices.ts')), true);
    assert.equal(existsSync(join(project, 'test/support/memoryTodos.ts')), false);
    assert.equal(
      existsSync(
        join(project, 'test/integration/domains/todos/features/todo-list/todoListService.test.ts'),
      ),
      true,
    );
    assert.equal(
      existsSync(join(project, 'test/support/mocks/features/database/openDatabase.ts')),
      true,
    );
    assert.match(readFileSync(join(project, 'knip.json'), 'utf8'), /test\/support\/mocks/u);
    assert.match(readFileSync(join(project, 'oxlint.config.ts'), 'utf8'), /testingConfig\]/u);
  });

  it('empties appFeatures.ts and drops the example tests without the fastify example', () => {
    const result = run(['app', '--stack', 'fastify', '-y', ...OFFLINE, '--no-example']);
    const project = join(result.cwd, 'app');
    assert.match(readFileSync(join(project, 'src/app/appFeatures.ts'), 'utf8'), /return \[\];/u);
    for (const file of [
      'test/support/fakeTodoServices.ts',
      'test/support/createTestServer.ts',
      'test/integration',
      'test/unit/domains',
    ]) {
      assert.equal(existsSync(join(project, file)), false, file);
    }
    assert.equal(
      existsSync(join(project, 'test/support/mocks/features/database/openDatabase.ts')),
      true,
    );
  });

  it('runs the fastify service tests on the in-memory store without SQLite', () => {
    const result = run(['app', '--stack', 'fastify', '-y', ...OFFLINE, '--no-database']);
    const project = join(result.cwd, 'app');
    for (const file of [
      'test/integration/domains/todos/features/todo-list/todoListService.test.ts',
      'test/integration/domains/todos/features/todo-stats/todoStatsService.test.ts',
      'test/unit/domains/todos/shared/features/todos/todosQueries.test.ts',
      'test/unit/app/buildApp.test.ts',
    ]) {
      const source = readFileSync(join(project, file), 'utf8');
      assert.doesNotMatch(source, /node:sqlite|DatabaseSync/u, file);
    }
    assert.doesNotMatch(
      readFileSync(join(project, 'test/unit/app/buildApp.test.ts'), 'utf8'),
      /mock\.module|openDatabase/u,
    );
    assert.equal(existsSync(join(project, 'test/support/mocks')), false);
    assert.doesNotMatch(readFileSync(join(project, 'knip.json'), 'utf8'), /test\/support\/mocks/u);
  });

  it('leaves no test folder, testing lint or mocks entry without the unit tests', () => {
    for (const stack of ['fastify', 'package']) {
      const result = run(['app', '--stack', stack, '-y', ...OFFLINE, '--no-unit-tests']);
      const project = join(result.cwd, 'app');
      for (const folder of ['test/integration', 'test/support', 'test/unit']) {
        assert.equal(existsSync(join(project, folder)), false, `${stack} ${folder}`);
      }
      const config = readFileSync(join(project, 'oxlint.config.ts'), 'utf8');
      assert.doesNotMatch(config, /testingConfig|oxlint-config-testing/u);
      assert.equal(
        manifest(project).devDependencies?.['@brutalway/oxlint-config-testing'],
        undefined,
      );
      assert.equal(manifest(project).scripts?.['test'], undefined);
      assert.doesNotMatch(readFileSync(join(project, 'knip.json'), 'utf8'), /mocks/u);
      assert.doesNotMatch(readFileSync(join(project, 'package.json'), 'utf8'), /test-support/u);
    }
  });

  it('drops the package doubles and their integration tests without the example', () => {
    const result = run(['app', '--stack', 'package', '-y', ...OFFLINE, '--no-example']);
    const project = join(result.cwd, 'app');
    assert.equal(existsSync(join(project, 'test/integration')), false);
    assert.equal(existsSync(join(project, 'test/support')), false);
    assert.doesNotMatch(readFileSync(join(project, 'knip.json'), 'utf8'), /mocks/u);
  });

  it('moves the i18next options of a vite project with French to I18nConfig.ts', () => {
    const result = run(['app', '--stack', 'vite', '-y', ...OFFLINE, '--i18n', 'en-fr']);
    const config = readFileSync(join(result.cwd, 'app/src/app/I18nConfig.ts'), 'utf8');
    assert.match(config, /fr: \{ app: frApp/u);
    assert.ok(config.indexOf('en: {') < config.indexOf('fr: {'));
  });

  it('puts the English resources before the French ones in react-native', () => {
    const result = run(['app', '--stack', 'react-native', '-y', ...OFFLINE, '--i18n', 'en-fr']);
    const config = readFileSync(join(result.cwd, 'app/src/I18nConfig.ts'), 'utf8');
    assert.ok(config.indexOf('en: {') < config.indexOf('fr: {'));
  });

  it('removes I18nConfig.ts and the testing lint of frontends without i18n or unit tests', () => {
    for (const stack of ['vite', 'next', 'react-native']) {
      const result = run(['app', '--stack', stack, '-y', ...OFFLINE, '--i18n', 'none']);
      const project = join(result.cwd, 'app');
      for (const file of ['src/app/I18nConfig.ts', 'src/I18nConfig.ts']) {
        assert.equal(existsSync(join(project, file)), false, `${stack} ${file}`);
      }
      assert.doesNotMatch(readFileSync(join(project, 'knip.json'), 'utf8'), /i18next/u);
      const bare = run(['app', '--stack', stack, '-y', ...OFFLINE, '--no-unit-tests']);
      const bareProject = join(bare.cwd, 'app');
      assert.doesNotMatch(
        readFileSync(join(bareProject, 'oxlint.config.ts'), 'utf8'),
        /testingConfig/u,
      );
      assert.doesNotMatch(readFileSync(join(bareProject, 'knip.json'), 'utf8'), /mocks/u);
      assert.equal(existsSync(join(bareProject, 'test/integration')), false, stack);
      assert.equal(
        manifest(bareProject).devDependencies?.['@brutalway/oxlint-config-testing'],
        undefined,
        stack,
      );
    }
  });

  it('drops the store double with the component tests of the example', () => {
    for (const stack of ['vite', 'next', 'react-native']) {
      const result = run(['app', '--stack', stack, '-y', ...OFFLINE, '--no-component-tests']);
      const project = join(result.cwd, 'app');
      assert.equal(existsSync(join(project, 'test/support/mocks')), false, stack);
      assert.equal(existsSync(join(project, 'test/integration')), false, stack);
      assert.doesNotMatch(readFileSync(join(project, 'knip.json'), 'utf8'), /mocks/u);
      assert.doesNotMatch(
        readFileSync(join(project, 'AGENTS.md'), 'utf8'),
        /TodoStatsContainer\.test|useTodoList\.test/u,
      );
    }
  });

  it('keeps the test folder of deps optional when a next project has none', () => {
    const result = run(['app', '--stack', 'next', '-y', ...OFFLINE, '--no-example', '--no-e2e']);
    assert.equal(result.status, 0, result.stdout);
    const project = join(result.cwd, 'app');
    assert.equal(existsSync(join(project, 'test')), false);
    assert.equal(
      manifest(project).scripts?.['deps'],
      'depcruise --output-type err-long src "@(test)"',
    );
  });

  it('reads the stack, the options, git and install from a preset', () => {
    const preset = JSON.stringify({
      stack: 'fastify',
      git: false,
      install: false,
      options: { swagger: false, ci: false },
    });
    const result = run(['app', '--preset', 'preset.json', '-y', '--local'], (cwd) =>
      writeFileSync(join(cwd, 'preset.json'), preset),
    );
    assert.deepEqual(outcome(result), { status: 0, stdout: CREATED_WITHOUT_GIT, stderr: '' });
    const project = join(result.cwd, 'app');
    assert.equal(existsSync(join(project, 'src/features/http-server/swaggerTheme.css')), false);
    assert.equal(existsSync(join(project, '.github/workflows/ci.yml')), false);
    assert.equal(existsSync(join(project, '.git')), false);
  });

  it('copies the vite overlays of the chosen options', () => {
    const options = [
      '--styling',
      'tailwind',
      '--ui',
      'shadcn',
      '--server-state',
      '--forms',
      '--i18n',
      'en-fr',
      '--react-compiler',
      '--analytics',
      'posthog',
      '--no-e2e',
      '--no-component-tests',
    ];
    const result = run(['app', '--stack', 'vite', '-y', ...OFFLINE, ...options]);
    assert.deepEqual(outcome(result), { status: 0, stdout: CREATED_WITHOUT_GIT, stderr: '' });
    const project = join(result.cwd, 'app');
    for (const file of [
      'third-party/shadcn/button.tsx',
      'components.json',
      'devApi.ts',
      'devApiRoutes.ts',
      'src/app/locales/fr/app.json',
      'src/shared/features/analytics/analyticsTracker.ts',
      'tsconfig.third-party.json',
    ]) {
      assert.equal(existsSync(join(project, file)), true, file);
    }
    for (const file of [
      'playwright.config.ts',
      'test/e2e/app.spec.ts',
      'src/domains/todos/features/todo-list/todo-list.css',
    ]) {
      assert.equal(existsSync(join(project, file)), false, file);
    }
  });

  it('copies the next overlays of the chosen options, with the route files of src/app/', () => {
    const options = [
      '--styling',
      'css-modules',
      '--i18n',
      'en-fr',
      '--analytics',
      'posthog',
      '--no-e2e',
      '--no-component-tests',
    ];
    const result = run(['app', '--stack', 'next', '-y', ...OFFLINE, ...options]);
    assert.deepEqual(outcome(result), { status: 0, stdout: CREATED_WITHOUT_GIT, stderr: '' });
    const project = join(result.cwd, 'app');
    for (const file of [
      'src/app/page.tsx',
      'src/app/page.module.css',
      'src/app/locales/fr/app.json',
      'src/features/language-switch/lib/requestLanguage.ts',
      'src/features/language-switch/components/LanguageSwitch.module.css',
      'src/shared/features/analytics/analyticsTracker.ts',
    ]) {
      assert.equal(existsSync(join(project, file)), true, file);
    }
    for (const file of ['src/app/App.tsx', 'playwright.config.ts', 'CHANGELOG.md']) {
      assert.equal(existsSync(join(project, file)), false, file);
    }
    assert.match(
      readFileSync(join(project, 'src/app/layout.tsx'), 'utf8'),
      /<html lang=\{language\}>/u,
    );
  });

  it('leaves i18next out of a next project in English only', () => {
    const result = run([
      'app',
      '--stack',
      'next',
      '-y',
      ...OFFLINE,
      '--i18n',
      'none',
      '--no-e2e',
      '--no-component-tests',
    ]);
    assert.deepEqual(outcome(result), { status: 0, stdout: CREATED_WITHOUT_GIT, stderr: '' });
    const project = join(result.cwd, 'app');
    for (const file of [
      'i18next.config.ts',
      'src/app/locales',
      'src/app/createI18n.ts',
      'vitest.setup.ts',
    ]) {
      assert.equal(existsSync(join(project, file)), false, file);
    }
    const manifest = readFileSync(join(project, 'package.json'), 'utf8');
    assert.doesNotMatch(manifest, /i18next/u);
    assert.match(
      readFileSync(
        join(project, 'src/domains/todos/features/todo-list/components/presenters/TodoInput.tsx'),
        'utf8',
      ),
      /label="New task"/u,
    );
  });

  it('copies the react-native overlays, names the app after its folder, keeps Expo Go', () => {
    const options = ['--i18n', 'en-fr', '--server-state', '--analytics', 'module', '--expo-go'];
    const result = run(['my-app', '--stack', 'react-native', '-y', ...OFFLINE, ...options]);
    assert.equal(result.status, 0, result.stdout);
    const project = join(result.cwd, 'my-app');
    for (const file of [
      'src/features/query-client/QueryProvider.tsx',
      'src/app/locales/fr/app.json',
      'src/features/language-switch/components/LanguageContainer.tsx',
      'src/domains/todos/features/todo-stats/useTodoStatsQuery.ts',
      'src/shared/features/analytics/analyticsTracker.ts',
    ]) {
      assert.equal(existsSync(join(project, file)), true, file);
    }
    for (const file of ['scripts/phone.ts', 'eas.json', 'CHANGELOG.md']) {
      assert.equal(existsSync(join(project, file)), false, file);
    }
    const app = readFileSync(join(project, 'app.json'), 'utf8');
    assert.match(app, /"slug": "my-app"/u);
    assert.match(app, /"package": "com\.example\.myapp"/u);
    assert.equal(manifest(project).dependencies?.['expo-dev-client'], undefined);
  });

  it('creates the package project with example, todo bin and release setup, at 0.1.0', () => {
    const result = run(['app', '--stack', 'package', '-y', ...OFFLINE]);
    assert.equal(result.status, 0, result.stdout);
    const project = join(result.cwd, 'app');
    const pkg = manifest(project);
    assert.deepEqual([pkg.name, pkg.version, pkg.private], ['app', '0.1.0', undefined]);
    assert.deepEqual(pkg.bin, { todo: './dist/todo.js' });
    assert.deepEqual(pkg.exports, {
      '.': { types: './dist/todos.d.ts', default: './dist/todos.js' },
    });
    assert.equal(pkg.scripts?.['release'], 'changeset publish');
    for (const file of [
      'src/domains/todos/shared/features/todos/todosFile.ts',
      'src/todo.ts',
      'src/todos.ts',
      'src/domains/todos/features/add-todo/addTodo.ts',
      '.changeset/config.json',
      '.github/workflows/release.yml',
      '.github/workflows/ci.yml',
      '.claude/settings.json',
    ]) {
      assert.equal(existsSync(join(project, file)), true, file);
    }
    assert.equal(existsSync(join(project, 'CHANGELOG.md')), false);
    assert.match(readFileSync(join(project, 'README.md'), 'utf8'), /^# app\n[\s\S]*from 'app';/u);
  });

  it('drops the example, the bin, the release setup, the hook and the workflows', () => {
    const result = run([
      'app',
      '--stack',
      'package',
      '-y',
      ...OFFLINE,
      '--no-example',
      '--no-bin',
      '--no-release',
      '--no-claude-hook',
      '--no-ci',
    ]);
    assert.equal(result.status, 0, result.stdout);
    const project = join(result.cwd, 'app');
    const pkg = manifest(project);
    assert.equal(pkg.bin, undefined);
    assert.deepEqual(pkg.exports, {
      '.': { types: './dist/greet.d.ts', default: './dist/greet.js' },
    });
    assert.equal(pkg.scripts?.['release'], undefined);
    assert.equal(pkg.devDependencies?.['@changesets/cli'], undefined);
    assert.equal(pkg.devDependencies?.['@brutalway/agent-hook'], undefined);
    for (const file of ['src/greet.ts', 'test/unit/greet.test.ts']) {
      assert.equal(existsSync(join(project, file)), true, file);
    }
    for (const file of [
      'src/todo.ts',
      'src/todos.ts',
      'src/cli.ts',
      'src/domains',
      'src/shared',
      '.changeset',
      '.github',
      '.claude',
    ]) {
      assert.equal(existsSync(join(project, file)), false, file);
    }
    assert.equal(
      readFileSync(join(project, 'tsdown.config.ts'), 'utf8').includes("entry: ['src/greet.ts'],"),
      true,
    );
  });

  it('gives the package skeleton a command named after the project when the bin is kept', () => {
    const result = run(['app', '--stack', 'package', '-y', ...OFFLINE, '--no-example']);
    assert.equal(result.status, 0, result.stdout);
    const project = join(result.cwd, 'app');
    assert.deepEqual(manifest(project).bin, { app: './dist/cli.js' });
    assert.equal(
      readFileSync(join(project, 'src/cli.ts'), 'utf8'),
      "#!/usr/bin/env node\nprocess.stdout.write('app\\n');\n",
    );
    assert.equal(
      readFileSync(join(project, 'tsdown.config.ts'), 'utf8').includes(
        "entry: ['src/cli.ts', 'src/greet.ts'],",
      ),
      true,
    );
  });

  it('keeps only the export of the package example without the bin', () => {
    const result = run(['app', '--stack', 'package', '-y', ...OFFLINE, '--no-bin']);
    assert.equal(result.status, 0, result.stdout);
    const project = join(result.cwd, 'app');
    assert.equal(manifest(project).bin, undefined);
    assert.equal(existsSync(join(project, 'src/todos.ts')), true);
    for (const file of ['src/todo.ts', 'test/unit/todo.test.ts']) {
      assert.equal(existsSync(join(project, file)), false, file);
    }
    assert.equal(
      readFileSync(join(project, 'tsdown.config.ts'), 'utf8').includes("entry: ['src/todos.ts'],"),
      true,
    );
    assert.equal(
      readFileSync(join(project, 'README.md'), 'utf8').includes('todo list --file'),
      false,
    );
  });
});
