import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { describe, it } from 'node:test';

const SWC = "{ parser: 'swc' }";
const DEPCRUISE = join(import.meta.dirname, 'node_modules', '.bin', 'depcruise');

function project(files: Record<string, string>, config = 'layers.cjs'): string {
  const root = mkdtempSync(join(tmpdir(), 'layers-'));
  const extended = JSON.stringify(join(import.meta.dirname, config));
  const all: Record<string, string> = {
    '.dependency-cruiser.cjs': `module.exports = { extends: ${extended}, options: ${SWC} };\n`,
    'package.json': JSON.stringify({ name: 'fixture', devDependencies: { tooling: '1.0.0' } }),
    'node_modules/tooling/package.json': JSON.stringify({ name: 'tooling', main: 'index.js' }),
    'node_modules/tooling/index.js': 'module.exports = 1;\n',
    ...files,
  };
  for (const [path, content] of Object.entries(all)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

function violatedRules(
  root: string,
  folders = ['src', 'test'].filter((folder) => existsSync(join(root, folder))),
): string[] {
  const result = spawnSync(DEPCRUISE, [...folders, '--output-type', 'json'], {
    cwd: root,
    encoding: 'utf8',
  });
  const report: { summary: { violations: { rule: { name: string } }[] } } = JSON.parse(
    result.stdout,
  );
  return [...new Set(report.summary.violations.map((violation) => violation.rule.name))].toSorted();
}

function source(exportName: string, ...imports: string[]): string {
  const lines = imports.map((path) => `import '${path}';`);
  return [...lines, `export const ${exportName} = 1;\n`].join('\n');
}

function fakePackage(name: string): Record<string, string> {
  return {
    [`node_modules/${name}/package.json`]: JSON.stringify({ name, main: 'index.js' }),
    [`node_modules/${name}/index.js`]: 'module.exports = 1;\n',
  };
}

describe('dependency-cruiser-config', () => {
  it('a layered project has no violation', () => {
    const root = project({
      'src/app/App.ts': source('app', '../features/editor/feature.ts'),
      'src/features/editor/feature.ts': source(
        'feature',
        '../../shared/plan/state.ts',
        './features/form/sub.ts',
      ),
      'src/features/editor/features/form/sub.ts': source('sub', '../../shared/help/helper.ts'),
      'src/features/editor/shared/help/helper.ts': source(
        'helper',
        '../../../../shared/util/util.ts',
      ),
      'src/shared/plan/state.ts': source('state', './label.ts'),
      'src/shared/plan/label.ts': 'export const label = 1;\n',
      'src/shared/util/util.ts': 'export const util = 1;\n',
      'src/app/Home.tsx': source(
        'Home',
        '../features/editor/EditorPage.tsx',
        '../features/theme/ThemeProvider.tsx',
      ),
      'src/features/editor/EditorPage.tsx': source('EditorPage', './useEditor.ts'),
      'src/features/editor/useEditor.ts': source('useEditor', './editorClient.ts'),
      'src/features/editor/editorClient.ts': 'export const editorClient = 1;\n',
      'src/features/theme/ThemeProvider.tsx': 'export const ThemeProvider = 1;\n',
      'src/features/editor/EditorLayout.tsx': source(
        'EditorLayout',
        '../../shared/analytics/analyticsTracker.ts',
      ),
      'src/shared/analytics/analyticsTracker.ts': 'export const analyticsTracker = 1;\n',
    });
    assert.deepEqual(violatedRules(root), []);
  });

  it('each rule reports its violation', () => {
    const root = project({
      'src/app/App.ts': source('app', '../shared/plan/state.ts'),
      'src/shared/plan/state.ts': source(
        'state',
        '../other/other.ts',
        '../../features/editor/feature.ts',
      ),
      'src/shared/other/other.ts': 'export const other = 1;\n',
      'src/features/editor/feature.ts': source(
        'feature',
        '../../app/App.ts',
        '../summary/summary.ts',
      ),
      'src/features/summary/summary.ts': 'export const summary = 1;\n',
      'src/features/editor/features/form/form.ts': source('form', '../list/list.ts'),
      'src/features/editor/features/list/list.ts': 'export const list = 1;\n',
      'src/features/editor/shared/help/helper.ts': source('helper', '../../features/list/list.ts'),
      'src/features/editor/components/Card.tsx': source(
        'Card',
        '../../../shared/other/useOther.ts',
      ),
      'src/shared/other/useOther.ts': source('useOther', './otherStore.ts'),
      'src/shared/other/otherStore.ts': 'export const otherStore = 1;\n',
      'src/features/editor/components/Panel.tsx': source('Panel', './EditorContainer.tsx'),
      'src/features/editor/components/EditorContainer.tsx': source(
        'EditorContainer',
        '../lib/editorClient.ts',
      ),
      'src/features/editor/lib/editorClient.ts': 'export const editorClient = 1;\n',
      'src/app/Screen.tsx': source('Screen', '../features/editor/components/Card.tsx'),
      'src/features/summary/lib/cartStore.ts': 'export const cartStore = 1;\n',
      'src/features/summary/lib/useCart.ts': source('useCart', './cartStore.ts'),
      'src/shared/cycle/a.ts': source('a', './b.ts'),
      'src/shared/cycle/b.ts': source('b', './a.ts'),
      'src/shared/misc/missing.ts': source('missing', './nothing.ts'),
      'src/shared/misc/prod.ts': source(
        'prod',
        '../../../test/unit/shared/misc/prod.test.ts',
        'tooling',
      ),
      'test/unit/shared/misc/prod.test.ts': 'export const fixture = 1;\n',
    });
    assert.deepEqual(
      violatedRules(root),
      [
        'app-composes-orchestrators',
        'app-only-to-features',
        'features-not-to-app',
        'no-circular',
        'no-cross-feature',
        'no-cross-shared',
        'no-cross-sub-feature',
        'no-cross-sub-shared',
        'no-prod-to-tests',
        'no-unresolvable',
        'not-to-dev-dep',
        'orchestrators-use-hooks',
        'presenters-are-pure',
        'presenters-render-presenters',
        'shared-not-to-features',
        'stores-in-their-folder',
      ].toSorted(),
    );
  });

  it('production never imports test/, a test imports test/support/ and test/e2e/', () => {
    const root = project({
      'src/shared/util/util.ts': 'export const util = 1;\n',
      'test/unit/shared/util/util.test.ts': source(
        'checked',
        '../../../../src/shared/util/util.ts',
        '../../../support/seed.ts',
        '../../../e2e/openApp.ts',
      ),
      'test/support/seed.ts': source('seed', '../../src/shared/util/util.ts', './more.ts'),
      'test/support/more.ts': 'export const more = 1;\n',
      'test/e2e/openApp.ts': 'export const openApp = 1;\n',
    });
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(
      join(root, 'src/shared/util/prod.ts'),
      source('prod', '../../../test/support/seed.ts', '../../../test/e2e/openApp.ts'),
    );
    assert.deepEqual(violatedRules(root), ['no-prod-to-tests']);
  });

  it('a helper of test/support/ reaches queries, workers and entry points like a test', () => {
    const server = project(
      {
        'src/shared/todos/todosQueries.ts': 'export const createTodosQueries = 1;\n',
        'src/shared/todos/sweepWorker.ts': 'export const createSweepWorker = 1;\n',
        'test/unit/shared/todos/todos.test.ts': source('checked', '../../../support/seedTodos.ts'),
        'test/support/seedTodos.ts': source(
          'seedTodos',
          '../../src/shared/todos/todosQueries.ts',
          '../../src/shared/todos/sweepWorker.ts',
          'node:https',
        ),
      },
      'server.cjs',
    );
    assert.deepEqual(violatedRules(server), []);
    const library = project(
      {
        'src/cli.ts': 'export const cli = 1;\n',
        'test/unit/shared/util/util.test.ts': source('checked', '../../../support/runCli.ts'),
        'test/support/runCli.ts': source('runCli', '../../src/cli.ts'),
      },
      'library.cjs',
    );
    assert.deepEqual(violatedRules(library), []);
  });

  it('a unit test imports its own source, its platform variant, Config and Types files', () => {
    const root = project({
      'src/features/a/lib/format.ts': 'export const format = 1;\n',
      'src/features/a/lib/slug.ts': 'export const slug = 1;\n',
      'src/features/a/AConfig.ts': 'export const A_CONFIG = 1;\n',
      'src/features/a/ATypes.ts': 'export const A_TYPES = 1;\n',
      'src/features/a/Button.native.tsx': 'export const Button = 1;\n',
      'test/unit/features/a/lib/format.test.ts': source(
        'checked',
        '../../../../../src/features/a/lib/format.ts',
        '../../../../../src/features/a/AConfig.ts',
        '../../../../../src/features/a/ATypes.ts',
      ),
      'test/unit/features/a/Button.test.tsx': source(
        'checked',
        '../../../../src/features/a/Button.native.tsx',
      ),
    });
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(
      join(root, 'test/unit/features/a/lib/format.test.ts'),
      source(
        'checked',
        '../../../../../src/features/a/lib/format.ts',
        '../../../../../src/features/a/lib/slug.ts',
      ),
    );
    assert.deepEqual(violatedRules(root), ['unit-test-own-source']);
  });

  it('a unit test may import the JSON source at its own path, and no other JSON file', () => {
    const root = project({
      'src/x/messages.json': '{}\n',
      'src/y/other.json': '{}\n',
      'test/unit/x/messages.test.ts': "import '../../../src/x/messages.json';\n",
    });
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(
      join(root, 'test/unit/x/messages.test.ts'),
      "import '../../../src/x/messages.json';\nimport '../../../src/y/other.json';\n",
    );
    assert.deepEqual(violatedRules(root), ['unit-test-own-source']);
  });

  it('a unit test follows the layer rules of its source', () => {
    const root = project({
      'src/features/a/features/form/form.ts': 'export const form = 1;\n',
      'src/features/a/features/list/ListConfig.ts': 'export const LIST = 1;\n',
      'src/features/b/BConfig.ts': 'export const B = 1;\n',
      'test/unit/features/a/features/form/form.test.ts': source(
        'checked',
        '../../../../../../src/features/a/features/form/form.ts',
        '../../../../../../src/features/a/features/list/ListConfig.ts',
        '../../../../../../src/features/b/BConfig.ts',
      ),
    });
    assert.deepEqual(violatedRules(root), ['no-cross-feature', 'no-cross-sub-feature']);
  });

  it('server data stays out of presenters and stores', () => {
    const root = project({
      'package.json': JSON.stringify({
        name: 'fixture',
        dependencies: { '@tanstack/react-query': '1.0.0' },
      }),
      ...fakePackage('@tanstack/react-query'),
      'src/shared/todos/todosClient.ts': 'export const todosClient = 1;\n',
      'src/shared/todos/todosKeys.ts': 'export const todosKeys = 1;\n',
      'src/shared/todos/hooks/useTodosQuery.ts': source(
        'useTodosQuery',
        '@tanstack/react-query',
        '../todosClient.ts',
        '../todosKeys.ts',
      ),
      'src/features/list/components/ListLayout.tsx': source(
        'ListLayout',
        '../../../shared/todos/hooks/useTodosQuery.ts',
      ),
    });
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(
      join(root, 'src/features/list/components/Item.tsx'),
      source('Item', '../../../shared/todos/todosClient.ts'),
    );
    writeFileSync(
      join(root, 'src/shared/todos/todosStore.ts'),
      source('todosStore', './todosClient.ts'),
    );
    assert.deepEqual(violatedRules(root), ['presenters-are-pure', 'stores-hold-no-server-data']);
  });

  it('a presenter calls local state hooks and reaches no store at any depth', () => {
    const root = project({
      'src/shared/clipboard/useCopy.ts': 'export const useCopy = 1;\n',
      'src/shared/clipboard/CommandLine.tsx': source('CommandLine', './useCopy.ts'),
      'src/shared/todos/todosStore.ts': 'export const todosStore = 1;\n',
      'src/shared/todos/useTodos.ts': source('useTodos', './todosStore.ts'),
      'src/features/list/useList.ts': source('useList', '../../shared/todos/useTodos.ts'),
      'src/features/list/components/ListContainer.tsx': source(
        'ListContainer',
        '../useList.ts',
        './Item.tsx',
      ),
      'src/features/list/components/Item.tsx': source(
        'Item',
        '../../../shared/clipboard/CommandLine.tsx',
      ),
    });
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(
      join(root, 'src/features/list/components/Row.tsx'),
      source('Row', '../useList.ts'),
    );
    assert.deepEqual(violatedRules(root), ['presenters-are-pure']);
  });

  it('the server rules keep queries behind services and SQLite in its own files', () => {
    const root = project(
      {
        'src/app/buildApp.ts': source(
          'app',
          '../features/database/openDatabase.ts',
          '../features/list/listService.ts',
        ),
        'src/features/database/openDatabase.ts': source('openDatabase', 'node:sqlite'),
        'src/shared/todos/todosQueries.ts': source('createTodosQueries', 'node:sqlite'),
        'src/features/list/listService.ts': source(
          'createListService',
          '../../shared/todos/todosQueries.ts',
        ),
        'src/features/list/listRoutes.ts': source(
          'listRoutes',
          '../../shared/todos/todosQueries.ts',
        ),
        'src/features/list/listHelper.ts': source(
          'listHelper',
          '../../shared/todos/todosQueries.ts',
          'node:sqlite',
        ),
        'test/unit/features/list/listService.test.ts': source(
          'checked',
          'node:sqlite',
          '../../../../src/features/list/listService.ts',
        ),
      },
      'server.cjs',
    );
    assert.deepEqual(violatedRules(root), [
      'database-in-queries',
      'queries-behind-services',
      'routes-not-to-queries',
    ]);
    rmSync(join(root, 'src/features/list/listHelper.ts'));
    assert.deepEqual(violatedRules(root), ['queries-behind-services', 'routes-not-to-queries']);
  });

  it('the server rules let a worker run queries and keep HTTP calls in clients', () => {
    const root = project(
      {
        'package.json': JSON.stringify({
          name: 'fixture',
          dependencies: { pg: '1.0.0', undici: '1.0.0' },
        }),
        ...fakePackage('pg'),
        ...fakePackage('undici'),
        'src/app/buildApp.ts': source('app', '../features/sweep/sweepWorker.ts'),
        'src/features/database/openDatabase.ts': source('openDatabase', 'pg'),
        'src/shared/todos/todosQueries.ts': source('createTodosQueries', 'pg'),
        'src/features/sweep/sweepWorker.ts': source(
          'createSweepWorker',
          '../../shared/todos/todosQueries.ts',
        ),
        'src/shared/todos/syncClient.ts': source('createSyncClient', 'undici', 'node:https'),
        'src/features/sweep/sweepService.ts': source('createSweepService', './sweepWorker.ts'),
        'src/features/list/listHelper.ts': source('listHelper', 'pg', 'undici'),
      },
      'server.cjs',
    );
    assert.deepEqual(violatedRules(root), [
      'database-in-queries',
      'http-in-clients',
      'workers-started-from-app',
    ]);
  });

  it('the server config keeps the layer rules', () => {
    const root = project(
      {
        'src/shared/util/util.ts': source('util', '../../features/list/feature.ts'),
        'src/features/list/feature.ts': 'export const feature = 1;\n',
      },
      'server.cjs',
    );
    assert.deepEqual(violatedRules(root), ['shared-not-to-features']);
  });

  it('the shadcn rules keep third-party/ apart from the app and its packages inside it', () => {
    const root = project(
      {
        'package.json': JSON.stringify({
          name: 'fixture',
          dependencies: { 'radix-ui': '1.0.0', 'class-variance-authority': '1.0.0' },
        }),
        ...fakePackage('radix-ui'),
        ...fakePackage('class-variance-authority'),
        'third-party/shadcn/button.tsx': source('Button', 'radix-ui', 'class-variance-authority'),
        'src/shared/ui/Panel.tsx': source('Panel', '../../../third-party/shadcn/button.tsx'),
      },
      'shadcn.cjs',
    );
    assert.deepEqual(violatedRules(root, ['src', 'third-party']), []);
    writeFileSync(join(root, 'src/shared/ui/lib.ts'), source('lib', 'radix-ui'));
    writeFileSync(
      join(root, 'third-party/shadcn/card.tsx'),
      source('Card', '../../src/shared/ui/Panel.tsx'),
    );
    assert.deepEqual(violatedRules(root, ['src', 'third-party']), [
      'third-party-not-to-src',
      'third-party-packages-only-from-third-party',
    ]);
  });

  it('the analytics SDK is only imported from analyticsTracker.ts', () => {
    const root = project({
      'package.json': JSON.stringify({ name: 'fixture', dependencies: { 'posthog-js': '1.0.0' } }),
      ...fakePackage('posthog-js'),
      'src/shared/analytics/analyticsTracker.ts': source('analyticsTracker', 'posthog-js'),
      'src/features/list/listLayout.ts': source(
        'listLayout',
        '../../shared/analytics/analyticsTracker.ts',
      ),
    });
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(
      join(root, 'src/features/list/listHelper.ts'),
      source('listHelper', 'posthog-js'),
    );
    assert.deepEqual(violatedRules(root), ['analytics-in-tracker']);
  });

  it('posthog-react-native is an analytics SDK too', () => {
    const root = project({
      'package.json': JSON.stringify({
        name: 'fixture',
        dependencies: { 'posthog-react-native': '1.0.0' },
      }),
      ...fakePackage('posthog-react-native'),
      'src/features/list/listHelper.ts': source('listHelper', 'posthog-react-native'),
    });
    assert.deepEqual(violatedRules(root), ['analytics-in-tracker']);
  });

  it('the library rules keep entry points at the root of src/, imported by tests only', () => {
    const root = project(
      {
        'src/cli.ts': source('cli', './features/list/feature.ts'),
        'test/unit/cli.test.ts': source('checked', '../../src/cli.ts'),
        'src/features/list/feature.ts': source('feature', '../../shared/util/util.ts'),
        'src/shared/util/util.ts': 'export const util = 1;\n',
      },
      'library.cjs',
    );
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(join(root, 'src/features/list/helper.ts'), source('helper', '../../cli.ts'));
    mkdirSync(join(root, 'src/app'));
    writeFileSync(join(root, 'src/app/App.ts'), source('app', '../features/list/feature.ts'));
    assert.deepEqual(violatedRules(root), ['entries-not-imported', 'no-app-folder']);
  });

  it('the library rules accept a peer dependency also in dev, not a dev dependency alone', () => {
    const root = project(
      {
        'package.json': JSON.stringify({
          name: 'fixture',
          peerDependencies: { host: '1.0.0' },
          devDependencies: { host: '1.0.0', tooling: '1.0.0' },
        }),
        ...fakePackage('host'),
        'src/Config.ts': source('config', 'host'),
      },
      'library.cjs',
    );
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(join(root, 'src/Build.ts'), source('build', 'tooling'));
    assert.deepEqual(violatedRules(root), ['not-to-dev-dep']);
  });

  it('applies the sub-feature rules below the first level under a name with the level', () => {
    const root = project({
      'src/features/editor/features/form/features/fields/fields.ts': source(
        'fields',
        '../../shared/help/help.ts',
      ),
      'src/features/editor/features/form/shared/help/help.ts': 'export const help = 1;\n',
    });
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(
      join(root, 'src/features/editor/features/form/features/fields/name.ts'),
      source('name', '../submit/submit.ts'),
    );
    mkdirSync(join(root, 'src/features/editor/features/form/features/submit'));
    writeFileSync(
      join(root, 'src/features/editor/features/form/features/submit/submit.ts'),
      'export const submit = 1;\n',
    );
    mkdirSync(join(root, 'src/features/editor/features/form/shared/check'));
    writeFileSync(
      join(root, 'src/features/editor/features/form/shared/check/check.ts'),
      source('check', '../../features/submit/submit.ts'),
    );
    assert.deepEqual(violatedRules(root), [
      'no-cross-sub-feature-level-2',
      'no-cross-sub-shared-level-2',
    ]);
  });

  it('applies the same rules inside a shared feature and keeps nested shared apart', () => {
    const root = project({
      'src/features/editor/features/form/form.ts': source('form', '../../shared/draft/draft.ts'),
      'src/features/editor/shared/draft/draft.ts': 'export const draft = 1;\n',
      'src/shared/plan/features/steps/steps.ts': source('steps', '../../shared/lock/lock.ts'),
      'src/shared/plan/shared/lock/lock.ts': 'export const lock = 1;\n',
      'src/shared/plan/plan.ts': source('plan', './features/steps/steps.ts'),
    });
    assert.deepEqual(violatedRules(root), []);
    const imports: Record<string, string> = {
      'src/shared/plan/features/budget/budget.ts': source('budget', '../steps/steps.ts'),
      'src/shared/plan/features/steps/total.ts': source('total', '../../plan.ts'),
      'src/features/editor/shared/history/history.ts': source(
        'history',
        '../draft/draft.ts',
        '../../features/form/form.ts',
      ),
      'src/shared/plan/shared/check/check.ts': source('check', '../lock/lock.ts'),
    };
    for (const [path, content] of Object.entries(imports)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), content);
    }
    assert.deepEqual(violatedRules(root), ['no-cross-sub-feature', 'no-cross-sub-shared']);
  });

  it('rejects a feature nested more than 10 levels deep, and any import of it', () => {
    const levels = Array.from({ length: 10 }, (_, index) => `/features/f${index + 2}`);
    const nested = `src/features/f1${levels.join('')}`;
    const tenLevels = nested.slice(0, nested.lastIndexOf('/features/'));
    const root = project({
      'src/shared/util/util.ts': 'export const util = 1;\n',
      [`${tenLevels}/leaf.ts`]: source('leaf', `${'../'.repeat(20)}shared/util/util.ts`),
    });
    assert.deepEqual(violatedRules(root), []);
    mkdirSync(join(root, nested), { recursive: true });
    writeFileSync(
      join(root, nested, 'deep.ts'),
      source('deep', `${'../'.repeat(22)}shared/util/util.ts`),
    );
    const mirror = join(root, 'test/unit', nested.slice('src/'.length));
    mkdirSync(mirror, { recursive: true });
    writeFileSync(
      join(mirror, 'deep.test.ts'),
      source('checked', `${relative(mirror, join(root, nested))}/deep.ts`),
    );
    assert.deepEqual(violatedRules(root), [
      'feature-nesting-too-deep',
      'feature-nesting-too-deep-imported',
    ]);
  });

  it('lets Container, Layout, Page, Content, Config and Provider read a store, no other', () => {
    const root = project({
      'src/features/list/listStore.ts': 'export const listStore = 1;\n',
      ...Object.fromEntries(
        ['Container', 'Layout', 'Page', 'Content', 'Config', 'Provider'].map((suffix) => [
          `src/features/list/components/List${suffix}.tsx`,
          `import { listStore } from '../listStore.ts';\nexport const List${suffix} = listStore;\n`,
        ]),
      ),
    });
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(
      join(root, 'src/features/list/components/ListItem.tsx'),
      source('ListItem', '../listStore.ts'),
    );
    assert.deepEqual(violatedRules(root), ['presenters-are-pure']);
  });
});
