import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { describe, it } from 'node:test';
import { graph, source, violationsOf } from './lib/graph.ts';
import { fakePackage, project, violatedRules } from './lib/project.ts';

const { VALUE_KIND } = createRequire(import.meta.url)('./lib/scopes.cjs');
const TODOS = '../../src/shared/features/todos';

function lines(...content: string[]): string {
  return `${content.join('\n')}\n`;
}

const MEMBER = 'src/domains/todos/features/add/Add.ts';
const OTHER_MEMBER = 'src/domains/todos/features/list/List.ts';
const DOMAIN_SHARED = 'src/domains/todos/shared/features/todos/todos.ts';
const OTHER_DOMAIN_SHARED = 'src/domains/todos/shared/features/stats/stats.ts';
const ROOT_FEATURE = 'src/features/list/List.ts';
const ROOT_SHARED = 'src/shared/features/theme/theme.ts';
const SHARED_MEMBER = 'src/shared/domains/images/features/picker/Picker.ts';
const OTHER_SHARED_MEMBER = 'src/shared/domains/images/features/crop/Crop.ts';
const SHARED_DOMAIN_PRIVATE = 'src/shared/domains/images/shared/features/resize/resize.ts';

describe('dependency-cruiser-config', () => {
  it('a layered project has no violation', () => {
    const root = project({
      'src/app/App.ts': source('app', '../features/editor/feature.ts'),
      'src/features/editor/feature.ts': source(
        'feature',
        '../../shared/features/plan/state.ts',
        './features/form/sub.ts',
      ),
      'src/features/editor/features/form/sub.ts': source(
        'sub',
        '../../shared/features/help/helper.ts',
      ),
      'src/features/editor/shared/features/help/helper.ts': source(
        'helper',
        '../../../../../shared/features/util/util.ts',
      ),
      'src/shared/features/plan/state.ts': source('state', './label.ts'),
      'src/shared/features/plan/label.ts': 'export const label = 1;\n',
      'src/shared/features/util/util.ts': 'export const util = 1;\n',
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
        '../../shared/features/analytics/analyticsTracker.ts',
      ),
      'src/shared/features/analytics/analyticsTracker.ts': 'export const analyticsTracker = 1;\n',
    });
    assert.deepEqual(violatedRules(root), []);
  });

  it('each rule reports its violation', () => {
    const root = project({
      'src/app/App.ts': source('app', '../shared/features/plan/state.ts'),
      'src/shared/features/plan/state.ts': source(
        'state',
        '../other/other.ts',
        '../../../features/editor/feature.ts',
      ),
      'src/shared/features/other/other.ts': 'export const other = 1;\n',
      'src/features/editor/feature.ts': source(
        'feature',
        '../../app/App.ts',
        '../summary/summary.ts',
      ),
      'src/features/summary/summary.ts': 'export const summary = 1;\n',
      'src/features/editor/features/form/form.ts': source('form', '../list/list.ts'),
      'src/features/editor/features/list/list.ts': 'export const list = 1;\n',
      'src/features/editor/shared/features/help/helper.ts': source(
        'helper',
        '../../../features/list/list.ts',
      ),
      'src/features/editor/components/Card.tsx': source(
        'Card',
        '../../../shared/features/other/useOther.ts',
      ),
      'src/shared/features/other/useOther.ts': source('useOther', './otherStore.ts'),
      'src/shared/features/other/otherStore.ts': 'export const otherStore = 1;\n',
      'src/features/editor/components/Panel.tsx': source('Panel', './EditorContainer.tsx'),
      'src/features/editor/components/EditorContainer.tsx': source(
        'EditorContainer',
        '../lib/editorClient.ts',
      ),
      'src/features/editor/lib/editorClient.ts': 'export const editorClient = 1;\n',
      'src/app/Screen.tsx': source('Screen', '../features/editor/components/Card.tsx'),
      'src/features/summary/lib/cartStore.ts': 'export const cartStore = 1;\n',
      'src/features/summary/lib/useCart.ts': source('useCart', './cartStore.ts'),
      'src/shared/features/cycle/a.ts': source('a', './b.ts'),
      'src/shared/features/cycle/b.ts': source('b', './a.ts'),
      'src/shared/features/misc/missing.ts': source('missing', './nothing.ts'),
      'src/shared/features/misc/prod.ts': source(
        'prod',
        '../../../../test/unit/shared/features/misc/prod.test.ts',
        'tooling',
      ),
      'test/unit/shared/features/misc/prod.test.ts': 'export const fixture = 1;\n',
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
    const root = project(
      {
        'src/shared/features/util/util.ts': 'export const util = 1;\n',
        'test/unit/shared/features/util/util.test.ts': source(
          'checked',
          '../../../../../src/shared/features/util/util.ts',
          '../../../../support/seed.ts',
          '../../../../e2e/openApp.ts',
        ),
        'test/support/seed.ts': lines(
          "import type { util } from '../../src/shared/features/util/util.ts';",
          "import './more.ts';",
          'export const seed: typeof util | undefined = undefined;',
        ),
        'test/support/more.ts': 'export const more = 1;\n',
        'test/e2e/openApp.ts': 'export const openApp = 1;\n',
      },
      'layers.cjs',
    );
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(
      join(root, 'src/shared/features/util/prod.ts'),
      source('prod', '../../../../test/support/seed.ts', '../../../../test/e2e/openApp.ts'),
    );
    assert.deepEqual(violatedRules(root), ['no-prod-to-tests']);
  });

  it('a helper of test/support/ types against queries, workers and entry points', () => {
    const server = project(
      {
        'src/shared/features/todos/todosQueries.ts': 'export const createTodosQueries = 1;\n',
        'src/shared/features/todos/sweepWorker.ts': 'export const createSweepWorker = 1;\n',
        'test/unit/shared/features/todos/todos.test.ts': source(
          'checked',
          '../../../../support/seedTodos.ts',
        ),
        'test/support/seedTodos.ts': lines(
          `import type { createTodosQueries } from '${TODOS}/todosQueries.ts';`,
          `import type { createSweepWorker } from '${TODOS}/sweepWorker.ts';`,
          "import 'node:https';",
          'export const seedTodos: [typeof createTodosQueries, typeof createSweepWorker][] = [];',
        ),
      },
      'server.cjs',
    );
    assert.deepEqual(violatedRules(server), []);
    const library = project(
      {
        'src/cli.ts': 'export const cli = 1;\n',
        'test/unit/shared/features/util/util.test.ts': source(
          'checked',
          '../../../../support/runCli.ts',
        ),
        'test/support/runCli.ts': lines(
          "import type { cli } from '../../src/cli.ts';",
          'export const runCli: typeof cli | undefined = undefined;',
        ),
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

  it('a platform-suffixed unit test imports its base source and its variants', () => {
    const files = {
      'src/features/banner/Banner.tsx': 'export const Banner = 1;\n',
      'src/features/banner/Banner.web.tsx': 'export const Banner = 1;\n',
      'src/features/banner/Banner.native.tsx': 'export const Banner = 1;\n',
      'src/features/banner/Other.tsx': 'export const Other = 1;\n',
      'test/unit/features/banner/Banner.web.test.tsx': source(
        'checked',
        '../../../../src/features/banner/Banner.tsx',
        '../../../../src/features/banner/Banner.web.tsx',
        '../../../../src/features/banner/Banner.native.tsx',
      ),
    };
    assert.deepEqual(violatedRules(project(files, 'layers.cjs')), []);
    const other = {
      ...files,
      'test/unit/features/banner/Banner.web.test.tsx': source(
        'checked',
        '../../../../src/features/banner/Banner.tsx',
        '../../../../src/features/banner/Other.tsx',
      ),
    };
    assert.deepEqual(violatedRules(project(other, 'layers.cjs')), ['unit-test-own-source']);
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
      lines("import '../../../src/x/messages.json';", "import '../../../src/y/other.json';"),
    );
    assert.deepEqual(violatedRules(root), ['unit-test-own-source']);
  });

  it('a unit test may import a Keys or Error file of src/', () => {
    const root = project({
      'src/x/notes.ts': 'export const notes = 1;\n',
      'src/x/notesKeys.ts': 'export const notesKeys = 1;\n',
      'src/x/ApiError.ts': 'export const ApiError = 1;\n',
      'test/unit/x/notes.test.ts': source(
        'checked',
        '../../../src/x/notes.ts',
        '../../../src/x/notesKeys.ts',
        '../../../src/x/ApiError.ts',
      ),
    });
    assert.deepEqual(violatedRules(root), []);
  });

  it('a unit test may import a source only as a type through import type * as', () => {
    const files = {
      'src/x/notes.ts': 'export const notes = 1;\n',
      'src/x/other.ts': 'export type A = 1;\nexport const b = 1;\n',
      'test/unit/x/notes.test.ts': lines(
        "import type * as Other from '../../../src/x/other.ts';",
        "import '../../../src/x/notes.ts';",
        'export const checked: typeof Other.b | undefined = undefined;',
      ),
    };
    assert.deepEqual(violatedRules(project(files, 'layers.cjs')), []);
    const mixed = {
      ...files,
      'test/unit/x/notes.test.ts': lines(
        "import { type A, b } from '../../../src/x/other.ts';",
        "import '../../../src/x/notes.ts';",
        'export const checked: A = b;',
      ),
    };
    assert.deepEqual(violatedRules(project(mixed, 'layers.cjs')), ['unit-test-own-source']);
  });

  it('a value kind imports only value kinds and json, even as a type', () => {
    const files = {
      'src/x/other.ts': 'export const other = 1;\n',
      'src/x/NoteTypes.ts': 'export const NOTE_TYPES = 1;\n',
      'src/x/NoteKeys.ts': 'export const NOTE_KEYS = 1;\n',
      'src/x/messages.json': '{}\n',
      'src/x/NoteConfig.ts': source('NOTE_CONFIG', './other.ts'),
    };
    assert.deepEqual(violatedRules(project(files, 'layers.cjs')), ['value-kinds-are-leaves']);
    const leaves = {
      ...files,
      'src/x/NoteConfig.ts': source(
        'NOTE_CONFIG',
        './NoteTypes.ts',
        './NoteKeys.ts',
        './messages.json',
      ),
    };
    assert.deepEqual(violatedRules(project(leaves, 'layers.cjs')), []);
    const typeOnly = {
      ...files,
      'src/x/NoteConfig.ts': lines(
        "import type { Other } from './other.ts';",
        'export const NOTE_CONFIG: Other | undefined = undefined;',
      ),
      'src/x/other.ts': 'export type Other = 1;\n',
    };
    assert.deepEqual(violatedRules(project(typeOnly, 'layers.cjs')), ['value-kinds-are-leaves']);
    const error = {
      'src/x/ApiError.ts': 'export class ApiError extends Error {}\n',
    };
    assert.deepEqual(violatedRules(project(error, 'layers.cjs')), []);
  });

  it('a value kind imports a Schemas file only as a type', () => {
    const files = {
      ...fakePackage('zod'),
      'src/x/NoteSchemas.ts': "import 'zod';\nexport const NoteSchema = 1;\n",
      'src/x/NoteTypes.ts': lines(
        "import type { NoteSchema } from './NoteSchemas.ts';",
        "import type { ZodType } from 'zod';",
        'export type Note = typeof NoteSchema;',
        'export type Parser = ZodType;',
      ),
    };
    assert.deepEqual(violatedRules(project(files)), []);
    const runtime = {
      ...files,
      'src/x/NoteTypes.ts': source('NOTE_TYPES', './NoteSchemas.ts'),
    };
    assert.deepEqual(violatedRules(project(runtime)), ['value-kinds-only-type-schemas']);
  });

  it('a type-only import counts for the layer rules and for cycles', () => {
    const typeImports = {
      'src/features/a/a.ts': "import type { b } from '../b/b.ts';\nexport const a: typeof b = 1;\n",
      'src/features/b/b.ts': 'export const b = 1;\n',
    };
    assert.deepEqual(violatedRules(project(typeImports)), ['no-cross-feature']);
    const cycle = {
      'src/shared/features/x/a.ts': "import type { b } from './b.ts';\nexport type A = typeof b;\n",
      'src/shared/features/x/b.ts':
        "import type { A } from './a.ts';\nexport const b: A | 1 = 1;\n",
    };
    assert.deepEqual(violatedRules(project(cycle)), ['no-circular']);
  });

  it('the verdict on type-only imports is the same with the default parser', () => {
    const files = {
      'src/features/a/a.ts': "import type { b } from '../b/b.ts';\nexport const a: typeof b = 1;\n",
      'src/features/b/b.ts': 'export const b = 1;\n',
      'src/features/c/c.ts': "import { type d } from '../d/d.ts';\nexport const c: typeof d = 1;\n",
      'src/features/d/d.ts': 'export const d = 1;\n',
      'src/features/e/EItem.tsx':
        "import type { s } from './eStore.ts';\nexport const e: typeof s = 1;\n",
      'src/features/e/eStore.ts': 'export const s = 1;\n',
    };
    const expected = ['no-cross-feature', 'presenters-are-pure'];
    const swcForced = { parser: 'swc', tsPreCompilationDeps: false };
    assert.deepEqual(violatedRules(project(files, 'layers.cjs', swcForced)), expected);
    const defaultParser = { parser: undefined };
    assert.deepEqual(violatedRules(project(files, 'layers.cjs', defaultParser)), expected);
    const blind = { parser: undefined, tsPreCompilationDeps: false };
    assert.deepEqual(violatedRules(project(files, 'layers.cjs', blind)), []);
  });

  it('a presenter reaches a store or a client through a type import too', () => {
    const files = {
      'src/features/list/listStore.ts': 'export const listStore = 1;\n',
      'src/features/list/listClient.ts': 'export const listClient = 1;\n',
      'src/features/list/Row.tsx': lines(
        "import type { listStore } from './listStore.ts';",
        'export const Row = 1 as typeof listStore;',
      ),
      'src/features/list/Cell.tsx': lines(
        "import type { listClient } from './listClient.ts';",
        'export const Cell = 1 as typeof listClient;',
      ),
    };
    assert.deepEqual(violatedRules(project(files)), ['presenters-are-pure']);
  });

  it('a presenter imports neither zustand nor react-query, even as a type', () => {
    const libraries = {
      ...fakePackage('zustand'),
      ...fakePackage('@tanstack/react-query'),
      'package.json': JSON.stringify({
        name: 'fixture',
        dependencies: { zustand: '1.0.0', '@tanstack/react-query': '1.0.0' },
      }),
    };
    const direct = project({
      ...libraries,
      'src/features/list/Row.tsx': source('Row', 'zustand'),
    });
    assert.deepEqual(violatedRules(direct), ['presenters-no-state-libraries']);
    const typed = project({
      ...libraries,
      'src/features/list/Row.tsx': lines(
        "import type { QueryClient } from '@tanstack/react-query';",
        'export const Row = 1 as QueryClient | 1;',
      ),
    });
    assert.deepEqual(violatedRules(typed), ['presenters-no-state-libraries']);
    const throughHook = project({
      ...libraries,
      'src/features/list/useList.ts': source('useList', 'zustand'),
      'src/features/list/Row.tsx': source('Row', './useList.ts'),
    });
    assert.deepEqual(violatedRules(throughHook), []);
  });

  it('the value kinds are the files ending in Config, Types, Keys or Error', () => {
    assert.equal(VALUE_KIND, '(?:Config|Types|Keys|Error)\\.ts$');
    const suffixes = /^\(\?:(.+)\)\\\.ts\$$/u.exec(VALUE_KIND)?.[1]?.split('|');
    assert.deepEqual(suffixes, ['Config', 'Types', 'Keys', 'Error']);
  });

  it('test/support imports from src only types, value kinds and json', () => {
    const base = {
      'src/x/notify.ts': 'export const notify = 1;\n',
      'src/x/XKeys.ts': 'export const X_KEYS = 1;\n',
      'src/x/data.json': '{}\n',
      'src/x/createI18n.ts': 'export const createI18n = 1;\n',
    };
    const runtime = {
      ...base,
      'test/support/helper.ts': source('helper', '../../src/x/notify.ts'),
    };
    assert.deepEqual(violatedRules(project(runtime, 'layers.cjs')), [
      'test-support-no-src-runtime',
    ]);
    const allowed = {
      ...base,
      'test/support/helper.ts': lines(
        "import type { notify } from '../../src/x/notify.ts';",
        "import '../../src/x/XKeys.ts';",
        "import '../../src/x/data.json';",
        'export const helper: typeof notify | undefined = undefined;',
      ),
    };
    assert.deepEqual(violatedRules(project(allowed, 'layers.cjs')), []);
    for (const setup of ['jest.setup.ts', 'vitest.setup.ts']) {
      const root = project(
        { ...base, [setup]: source('setup', './src/x/createI18n.ts') },
        'layers.cjs',
      );
      assert.deepEqual(violatedRules(root, ['src', setup]), ['test-support-no-src-runtime']);
    }
    const double = {
      ...base,
      'test/support/mocks/x/notify.ts': lines(
        "import type * as Real from '../../../../src/x/notify.ts';",
        'export const notify: typeof Real.notify | undefined = undefined;',
      ),
    };
    assert.deepEqual(violatedRules(project(double, 'layers.cjs')), []);
  });

  it('test/integration follows the layer rules of its source', () => {
    const root = project({
      'src/features/a/a.ts': 'export const a = 1;\n',
      'src/features/b/b.ts': 'export const b = 1;\n',
      'test/integration/features/a/a.test.ts': source(
        'checked',
        '../../../../src/features/a/a.ts',
        '../../../../src/features/b/b.ts',
      ),
    });
    assert.deepEqual(violatedRules(root), ['no-cross-feature']);
  });

  it('a file of test/ imports local files only from src/ and test/', () => {
    const files = {
      'package.json': JSON.stringify({
        name: 'fixture',
        dependencies: { 'some-package': '1.0.0' },
      }),
      ...fakePackage('some-package'),
      'src/x/x.ts': 'export const x = 1;\n',
      'src/x/XKeys.ts': 'export const X_KEYS = 1;\n',
      'tools/forward.ts': 'export const forward = 1;\n',
      'test/support/seed.ts': 'export const seed = 1;\n',
    };
    const cases: Record<string, { allowed: string[]; forbidden: string }> = {
      'test/support/helper.ts': {
        allowed: ['some-package', '../../src/x/XKeys.ts', './seed.ts'],
        forbidden: '../../tools/forward.ts',
      },
      'jest.setup.ts': {
        allowed: ['some-package', './src/x/XKeys.ts', './test/support/seed.ts'],
        forbidden: './tools/forward.ts',
      },
    };
    for (const [importer, { allowed, forbidden }] of Object.entries(cases)) {
      const folders = ['src', 'test', 'tools', importer];
      const clean = project({ ...files, [importer]: source('importer', ...allowed) });
      assert.deepEqual(violatedRules(clean, folders), [], importer);
      const forwarding = project({ ...files, [importer]: source('importer', forbidden) });
      assert.deepEqual(violatedRules(forwarding, folders), ['test-imports-src-and-test-only']);
    }
  });

  it('no-prod-to-tests still forbids src importing test/integration and test/support', () => {
    const root = project({
      'src/x/x.ts': source('x', '../../test/integration/x/x.test.ts', '../../test/support/seed.ts'),
      'test/integration/x/x.test.ts': 'export const checked = 1;\n',
      'test/support/seed.ts': 'export const seed = 1;\n',
    });
    assert.deepEqual(violatedRules(root), ['no-prod-to-tests']);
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
      'src/shared/features/todos/todosClient.ts': 'export const todosClient = 1;\n',
      'src/shared/features/todos/todosKeys.ts': 'export const todosKeys = 1;\n',
      'src/shared/features/todos/hooks/useTodosQuery.ts': source(
        'useTodosQuery',
        '@tanstack/react-query',
        '../todosClient.ts',
        '../todosKeys.ts',
      ),
      'src/features/list/components/ListLayout.tsx': source(
        'ListLayout',
        '../../../shared/features/todos/hooks/useTodosQuery.ts',
      ),
    });
    assert.deepEqual(violatedRules(root), []);
    writeFileSync(
      join(root, 'src/features/list/components/Item.tsx'),
      source('Item', '../../../shared/features/todos/todosClient.ts'),
    );
    writeFileSync(
      join(root, 'src/shared/features/todos/todosStore.ts'),
      source('todosStore', './todosClient.ts'),
    );
    assert.deepEqual(violatedRules(root), ['presenters-are-pure', 'stores-hold-no-server-data']);
  });

  it('a presenter calls local state hooks and reaches no store at any depth', () => {
    const root = project({
      'src/shared/features/clipboard/useCopy.ts': 'export const useCopy = 1;\n',
      'src/shared/features/clipboard/CommandLine.tsx': source('CommandLine', './useCopy.ts'),
      'src/shared/features/todos/todosStore.ts': 'export const todosStore = 1;\n',
      'src/shared/features/todos/useTodos.ts': source('useTodos', './todosStore.ts'),
      'src/features/list/useList.ts': source('useList', '../../shared/features/todos/useTodos.ts'),
      'src/features/list/components/ListContainer.tsx': source(
        'ListContainer',
        '../useList.ts',
        './Item.tsx',
      ),
      'src/features/list/components/Item.tsx': source(
        'Item',
        '../../../shared/features/clipboard/CommandLine.tsx',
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
        'src/shared/features/todos/todosQueries.ts': source('createTodosQueries', 'node:sqlite'),
        'src/features/list/listService.ts': source(
          'createListService',
          '../../shared/features/todos/todosQueries.ts',
        ),
        'src/features/list/listRoutes.ts': source(
          'listRoutes',
          '../../shared/features/todos/todosQueries.ts',
        ),
        'src/features/list/listHelper.ts': source(
          'listHelper',
          '../../shared/features/todos/todosQueries.ts',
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
        'src/shared/features/todos/todosQueries.ts': source('createTodosQueries', 'pg'),
        'src/features/sweep/sweepWorker.ts': source(
          'createSweepWorker',
          '../../shared/features/todos/todosQueries.ts',
        ),
        'src/shared/features/todos/syncClient.ts': source(
          'createSyncClient',
          'undici',
          'node:https',
        ),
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
        'src/shared/features/util/util.ts': source('util', '../../../features/list/feature.ts'),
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
        'src/shared/features/ui/Panel.tsx': source(
          'Panel',
          '../../../../third-party/shadcn/button.tsx',
        ),
      },
      'shadcn.cjs',
    );
    assert.deepEqual(violatedRules(root, ['src', 'third-party']), []);
    writeFileSync(join(root, 'src/shared/features/ui/lib.ts'), source('lib', 'radix-ui'));
    writeFileSync(
      join(root, 'third-party/shadcn/card.tsx'),
      source('Card', '../../src/shared/features/ui/Panel.tsx'),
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
      'src/shared/features/analytics/analyticsTracker.ts': source('analyticsTracker', 'posthog-js'),
      'src/features/list/listLayout.ts': source(
        'listLayout',
        '../../shared/features/analytics/analyticsTracker.ts',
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
        'src/features/list/feature.ts': source('feature', '../../shared/features/util/util.ts'),
        'src/shared/features/util/util.ts': 'export const util = 1;\n',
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
        '../../shared/features/help/help.ts',
      ),
      'src/features/editor/features/form/shared/features/help/help.ts': 'export const help = 1;\n',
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
    mkdirSync(join(root, 'src/features/editor/features/form/shared/features/check'));
    writeFileSync(
      join(root, 'src/features/editor/features/form/shared/features/check/check.ts'),
      source('check', '../../../features/submit/submit.ts'),
    );
    assert.deepEqual(violatedRules(root), [
      'no-cross-sub-feature-level-2',
      'no-cross-sub-shared-level-2',
    ]);
  });

  it('applies the same rules inside a shared feature and keeps nested shared apart', () => {
    const root = project({
      'src/features/editor/features/form/form.ts': source(
        'form',
        '../../shared/features/draft/draft.ts',
      ),
      'src/features/editor/shared/features/draft/draft.ts': 'export const draft = 1;\n',
      'src/shared/features/plan/features/steps/steps.ts': source(
        'steps',
        '../../shared/features/lock/lock.ts',
      ),
      'src/shared/features/plan/shared/features/lock/lock.ts': 'export const lock = 1;\n',
      'src/shared/features/plan/plan.ts': source('plan', './features/steps/steps.ts'),
    });
    assert.deepEqual(violatedRules(root), []);
    const imports: Record<string, string> = {
      'src/shared/features/plan/features/budget/budget.ts': source('budget', '../steps/steps.ts'),
      'src/shared/features/plan/features/steps/total.ts': source('total', '../../plan.ts'),
      'src/features/editor/shared/features/history/history.ts': source(
        'history',
        '../draft/draft.ts',
        '../../../features/form/form.ts',
      ),
      'src/shared/features/plan/shared/features/check/check.ts': source('check', '../lock/lock.ts'),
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
      'src/shared/features/util/util.ts': 'export const util = 1;\n',
      [`${tenLevels}/leaf.ts`]: source('leaf', `${'../'.repeat(20)}shared/features/util/util.ts`),
    });
    assert.deepEqual(violatedRules(root), []);
    mkdirSync(join(root, nested), { recursive: true });
    writeFileSync(
      join(root, nested, 'deep.ts'),
      source('deep', `${'../'.repeat(22)}shared/features/util/util.ts`),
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

  describe('domains', () => {
    it('a project with a domain has no violation', () => {
      assert.deepEqual(
        violationsOf({
          'src/app/App.ts': [MEMBER],
          [MEMBER]: [
            DOMAIN_SHARED,
            'src/domains/todos/features/add/features/chip/Chip.ts',
            ROOT_SHARED,
            SHARED_MEMBER,
          ],
        }),
        [],
      );
    });

    it('a sub-feature imported from app/ is reported, a member of a domain is not', () => {
      assert.deepEqual(
        violationsOf({
          'src/app/App.ts': [
            'src/features/list/features/editor/Editor.ts',
            'src/domains/todos/features/stats/Stats.ts',
          ],
        }),
        ['sub-feature-only-from-parent'],
      );
    });

    it('a feature importing a sub-feature of a shared feature is reported', () => {
      assert.deepEqual(
        violationsOf({
          [ROOT_FEATURE]: ['src/shared/features/theme/features/dark/Dark.ts'],
        }),
        ['sub-feature-only-from-parent'],
      );
    });

    it('a parent importing its grandchild is reported', () => {
      assert.deepEqual(
        violationsOf({
          'src/features/a/A.ts': ['src/features/a/features/s/features/q/Q.ts'],
        }),
        ['sub-feature-only-from-parent-level-2'],
      );
    });

    it('a parent imports its sub-feature and a sub-feature its own sub-feature', () => {
      assert.deepEqual(
        violationsOf({
          'src/features/a/A.ts': ['src/features/a/features/s/S.ts'],
          'src/features/a/features/s/S.ts': ['src/features/a/features/s/features/q/Q.ts'],
        }),
        [],
      );
    });

    it('a mirror test imports its source, a test/support/ helper the inside of a domain', () => {
      assert.deepEqual(
        violationsOf({
          'test/unit/features/list/features/editor/Editor.test.tsx': [
            'src/features/list/features/editor/Editor.tsx',
          ],
          'test/support/seed.ts': [
            'src/domains/todos/features/add/AddKeys.ts',
            'src/domains/todos/shared/features/todos/todosTypes.ts',
          ],
        }),
        [],
      );
    });

    it('two members of the same domain do not import each other', () => {
      assert.deepEqual(violationsOf({ [MEMBER]: [OTHER_MEMBER] }), [
        'no-cross-feature',
        'no-cross-sub-feature',
      ]);
    });

    it('a member and a root feature do not import each other', () => {
      assert.deepEqual(violationsOf({ [MEMBER]: [ROOT_FEATURE] }), ['no-cross-feature']);
      assert.deepEqual(violationsOf({ [ROOT_FEATURE]: [MEMBER] }), ['no-cross-feature']);
    });

    it('members of two domains do not import each other', () => {
      assert.deepEqual(
        violationsOf({ 'src/domains/a/features/m/M.ts': ['src/domains/b/features/n/N.ts'] }),
        ['no-cross-feature'],
      );
    });

    it('a member of a nested domain does not import a member of the parent domain', () => {
      assert.deepEqual(
        violationsOf({
          'src/domains/a/domains/b/features/m/M.ts': ['src/domains/a/features/n/N.ts'],
        }),
        ['no-cross-feature'],
      );
    });

    it('two members of the same name in two domains do not import each other', () => {
      assert.deepEqual(
        violationsOf({
          'src/domains/a/features/m/M.ts': ['src/domains/b/features/m/M.ts'],
        }),
        ['no-cross-feature'],
      );
    });

    it('a domain named shared is a domain', () => {
      assert.deepEqual(
        violationsOf({ 'src/app/App.ts': ['src/domains/shared/features/m/M.ts'] }),
        [],
      );
    });

    it('app imports the shared/ of a feature of a feature: reported', () => {
      assert.deepEqual(
        violationsOf({ 'src/app/App.ts': ['src/features/f/shared/features/s/S.ts'] }),
        ['feature-shared-private'],
      );
    });

    it('main imports the shared/ of a feature of a feature: reported', () => {
      assert.deepEqual(violationsOf({ 'src/main.ts': ['src/features/f/shared/features/s/S.ts'] }), [
        'feature-shared-private',
      ]);
    });

    it('a feature imports the shared/ of a shared feature: reported', () => {
      assert.deepEqual(
        violationsOf({
          'src/features/g/G.ts': ['src/shared/features/t/shared/features/x/X.ts'],
        }),
        ['feature-shared-private'],
      );
    });

    it('app imports a member of a domain in the shared/ of a feature: reported', () => {
      assert.deepEqual(
        violationsOf({
          'src/app/App.ts': ['src/features/f/shared/domains/d/features/m/M.ts'],
        }),
        ['feature-shared-private'],
      );
    });

    it('a feature imports its own shared/', () => {
      assert.deepEqual(
        violationsOf({ 'src/features/f/F.ts': ['src/features/f/shared/features/s/S.ts'] }),
        [],
      );
    });

    it('a sub-feature imports the shared/ of its parent', () => {
      assert.deepEqual(
        violationsOf({
          'src/features/f/features/g/G.ts': ['src/features/f/shared/features/s/S.ts'],
        }),
        [],
      );
    });

    it('the mirror test of a feature imports its shared/', () => {
      assert.deepEqual(
        violationsOf({
          'test/unit/features/f/shared/features/s/S.test.ts': [
            'src/features/f/shared/features/s/S.ts',
          ],
        }),
        [],
      );
    });

    it('a shared feature imports its own shared/', () => {
      assert.deepEqual(
        violationsOf({
          'src/shared/features/t/T.ts': ['src/shared/features/t/shared/features/x/X.ts'],
        }),
        [],
      );
    });

    it('the shared/ of a member is private to the member', () => {
      assert.deepEqual(
        violationsOf({
          'src/domains/d/features/m/M.ts': ['src/domains/d/features/m/shared/features/s/S.ts'],
        }),
        [],
      );
      assert.deepEqual(
        violationsOf({
          'src/app/App.ts': ['src/domains/d/features/m/shared/features/s/S.ts'],
        }),
        ['feature-shared-private-level-2'],
      );
    });

    it('a feature importing the shared/ of a domain is reported', () => {
      assert.deepEqual(violationsOf({ [ROOT_FEATURE]: [DOMAIN_SHARED] }), [
        'domain-shared-private',
      ]);
    });

    it('a member of a nested domain imports the shared/ of the parent domain', () => {
      assert.deepEqual(
        violationsOf({
          'src/domains/a/domains/b/features/m/M.ts': ['src/domains/a/shared/features/s/S.ts'],
        }),
        [],
      );
    });

    it('a member of the parent imports the shared/ of the nested domain: reported', () => {
      assert.deepEqual(
        violationsOf({
          'src/domains/a/features/n/N.ts': ['src/domains/a/domains/b/shared/features/s/S.ts'],
        }),
        ['domain-shared-private-level-2', 'no-cross-sub-feature'],
      );
    });

    it('a member private shared feature imports the shared/ of its domain', () => {
      assert.deepEqual(
        violationsOf({
          'src/domains/todos/features/add/shared/features/p/P.ts': [DOMAIN_SHARED],
        }),
        [],
      );
    });

    it('the mirror test of a domain shared feature imports its source', () => {
      assert.deepEqual(
        violationsOf({
          'test/unit/domains/todos/shared/features/todos/todos.test.ts': [DOMAIN_SHARED],
        }),
        [],
      );
    });

    it('a domain shared feature importing a member is reported', () => {
      assert.deepEqual(violationsOf({ [DOMAIN_SHARED]: [MEMBER] }), [
        'domain-shared-not-to-features',
        'no-cross-sub-shared',
      ]);
    });

    it('a domain shared feature importing a root feature is reported', () => {
      assert.deepEqual(violationsOf({ [DOMAIN_SHARED]: [ROOT_FEATURE] }), [
        'domain-shared-not-to-features',
      ]);
    });

    it('a feature domain shared feature may import a root shared feature', () => {
      assert.deepEqual(violationsOf({ [DOMAIN_SHARED]: [ROOT_SHARED, SHARED_MEMBER] }), []);
    });

    it('a domain shared feature importing another shared feature of its domain is reported', () => {
      assert.deepEqual(violationsOf({ [DOMAIN_SHARED]: [OTHER_DOMAIN_SHARED] }), [
        'no-cross-sub-shared',
      ]);
    });

    it('two members of a shared domain do not import each other', () => {
      assert.deepEqual(violationsOf({ [SHARED_MEMBER]: [OTHER_SHARED_MEMBER] }), [
        'no-cross-shared',
        'no-cross-sub-feature',
      ]);
    });

    it('a shared domain member and a root shared feature do not import each other', () => {
      assert.deepEqual(violationsOf({ [SHARED_MEMBER]: [ROOT_SHARED] }), ['no-cross-shared']);
      assert.deepEqual(violationsOf({ [ROOT_SHARED]: [SHARED_MEMBER] }), ['no-cross-shared']);
    });

    it('a shared domain private feature importing a foreign member is reported', () => {
      assert.deepEqual(
        violationsOf({
          [SHARED_DOMAIN_PRIVATE]: ['src/shared/domains/icons/features/glyph/Glyph.ts'],
        }),
        ['no-cross-shared'],
      );
      assert.deepEqual(violationsOf({ [SHARED_DOMAIN_PRIVATE]: [ROOT_SHARED] }), [
        'no-cross-shared',
      ]);
    });

    it('a shared domain member imports the private shared feature of its domain', () => {
      assert.deepEqual(violationsOf({ [SHARED_MEMBER]: [SHARED_DOMAIN_PRIVATE] }), []);
    });

    it('the root shared/ importing a domain is reported', () => {
      assert.deepEqual(violationsOf({ [ROOT_SHARED]: [MEMBER] }), ['shared-not-to-features']);
    });

    it('app/ importing a member of a shared domain is reported', () => {
      assert.deepEqual(violationsOf({ 'src/app/App.ts': [SHARED_MEMBER] }), [
        'app-only-to-features',
      ]);
    });

    it('app/ importing a presenter of a member is reported', () => {
      assert.deepEqual(
        violationsOf({
          'src/app/App.ts': ['src/domains/todos/features/add/components/AddItem.tsx'],
        }),
        ['app-composes-orchestrators'],
      );
    });

    it('a presenter of a member reaching a store is reported', () => {
      assert.deepEqual(
        violationsOf({
          'src/domains/todos/features/add/components/AddItem.tsx': [
            'src/domains/todos/features/add/addStore.ts',
          ],
        }),
        ['presenters-are-pure'],
      );
    });

    it('a store sits at the root or in stores/ of a member, not at the root of a domain', () => {
      assert.deepEqual(
        violationsOf({
          'src/domains/d/features/m/useTodos.ts': [
            'src/domains/d/features/m/todosStore.ts',
            'src/domains/d/features/m/stores/listStore.ts',
          ],
          'src/domains/d/features/m/useShared.ts': ['src/domains/d/shared/features/s/sStore.ts'],
        }),
        [],
      );
      assert.deepEqual(violationsOf({ 'src/app/App.ts': ['src/domains/d/todosStore.ts'] }), [
        'stores-in-their-folder',
      ]);
    });

    it('the double of a store keeps the path of its store under test/support/mocks/', () => {
      const unit = 'test/unit/features/a/useTodos.test.ts';
      const hook = 'src/features/a/useTodos.ts';
      assert.deepEqual(
        violationsOf({
          [unit]: [hook, 'test/support/mocks/features/a/todosStore.ts'],
          'test/unit/features/a/list.test.ts': [
            'src/features/a/list.ts',
            'test/support/mocks/features/a/stores/listStore.ts',
          ],
          'test/unit/shared/features/s/s.test.ts': [
            'src/shared/features/s/s.ts',
            'test/support/mocks/domains/d/shared/features/s/sStore.ts',
          ],
        }),
        [],
      );
      assert.deepEqual(
        violationsOf({ [unit]: [hook, 'test/support/mocks/features/a/deep/todosStore.ts'] }),
        ['stores-in-their-folder'],
      );
      assert.deepEqual(violationsOf({ [unit]: [hook, 'test/support/mocks/todosStore.ts'] }), [
        'stores-in-their-folder',
      ]);
      assert.deepEqual(
        violationsOf({ [unit]: [hook, 'test/support/mocks/domains/d/todosStore.ts'] }),
        ['stores-in-their-folder'],
      );
    });

    it('ten named levels mixing domains, features and shared pass, eleven are too deep', () => {
      const levels = ['domains/d1', 'domains/d2', 'features/f3', 'features/f4'];
      levels.push('shared/features/f5', 'features/f6', 'shared/features/f7', 'features/f8');
      levels.push('shared/features/f9', 'features/f10');
      const ten = `src/${levels.join('/')}`;
      const eleven = `${ten}/features/f11`;
      assert.deepEqual(violationsOf({ [`${ten}/leaf.ts`]: [ROOT_SHARED] }), []);
      const root = project(
        graph({
          [`${ten}/leaf.ts`]: [ROOT_SHARED],
          [`${eleven}/deep.ts`]: [ROOT_SHARED],
          [`test/unit/${eleven.slice('src/'.length)}/deep.test.ts`]: [`${eleven}/deep.ts`],
        }),
      );
      assert.deepEqual(violatedRules(root), [
        'feature-nesting-too-deep',
        'feature-nesting-too-deep-imported',
      ]);
    });

    it('the per-level rules count domains and shared levels', () => {
      assert.deepEqual(
        violationsOf({
          'src/domains/d/features/m/features/a/A.ts': ['src/domains/d/features/m/features/b/B.ts'],
          'src/domains/d/features/m/shared/features/p/P.ts': [
            'src/domains/d/features/m/features/a/A.ts',
          ],
        }),
        ['no-cross-sub-feature-level-2', 'no-cross-sub-shared-level-2'],
      );
    });

    it('the server rules reach a shared feature of a domain through a service', () => {
      const queries = 'src/domains/todos/shared/features/todos/todosQueries.ts';
      assert.deepEqual(
        violationsOf(
          {
            'src/app/buildApp.ts': ['src/features/database/openDatabase.ts', MEMBER],
            'src/features/database/openDatabase.ts': ['node:sqlite'],
            [queries]: ['node:sqlite'],
            'src/domains/todos/features/add/addService.ts': [queries],
          },
          'server.cjs',
        ),
        [],
      );
      assert.deepEqual(
        violationsOf(
          {
            'src/domains/todos/features/add/addRoutes.ts': [queries],
            'src/domains/todos/features/add/addHelper.ts': ['node:sqlite'],
          },
          'server.cjs',
        ),
        ['database-in-queries', 'queries-behind-services', 'routes-not-to-queries'],
      );
      assert.deepEqual(
        violationsOf(
          { 'src/domains/todos/features/add/addHelper.ts': [queries], [queries]: [] },
          'server.cjs',
        ),
        ['queries-behind-services'],
      );
    });

    it('the library rules let an entry point import a member', () => {
      assert.deepEqual(
        violationsOf(
          {
            'src/todo.ts': [MEMBER],
            'test/unit/domains/todos/features/add/Add.test.ts': [MEMBER],
          },
          'library.cjs',
        ),
        [],
      );
      assert.deepEqual(violationsOf({ [MEMBER]: ['src/todo.ts'] }, 'library.cjs'), [
        'entries-not-imported',
      ]);
    });
  });
});
