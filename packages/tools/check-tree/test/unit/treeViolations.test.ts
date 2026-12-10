import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { treeViolations } from '#src/treeViolations.ts';

function tree(files: string[], folders: string[] = []): string {
  const root = join(mkdtempSync(join(tmpdir(), 'tree-')), 'src');
  for (const folder of folders) mkdirSync(join(root, folder), { recursive: true });
  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), '');
  }
  return root;
}

const FEATURE_KIND_REASON = [
  /a feature or a shared feature holds kind folders, features\/ for its sub-features and /u,
  /shared\/ for the shared features they have in common, move it into features\/ as a /u,
  /sub-feature, into shared\/features\/ as a shared feature, or spread its files into /u,
  /kind folders; /u,
  /a feature that groups sub-features in domains is a domain$/u,
];
const LAYER_REASON = [
  /is not a layer: src\/ holds app\/, features\/, shared\/ and domains\/ next to its entry /u,
  /points, move it into one of them$/u,
];
const IN_DOMAIN_REASON = [
  /is not a layer: a domain holds features\/, shared\/ and domains\/ only, /u,
  /move it into the features\/ of the domain, or into one of its members$/u,
];
const IN_SHARED_REASON = [
  /is not a layer: a shared\/ holds features\/ and domains\/ only, /u,
  /move it into shared\/features\/ as a shared feature, or into shared\/domains\/ as a domain$/u,
];
const SHARED_ROOT_REASON = [
  /: shared\/ holds features\/ and domains\/ and no file, move each file into the shared /u,
  /feature of its concept$/u,
];
const LAYER_ROOT_REASON = [
  /: a domain, a features\/ and a domains\/ hold folders only, move each file into a /u,
  /feature or a shared feature$/u,
];
const LOCALES_REASON = /: locales\/ holds one folder per language, /u;
const JSON_ONLY_REASON = /: a language folder holds .json files only$/u;

function looseFiles(name: string, kind: string, count: number, listed: string): string {
  return `${name} holds ${count} ${kind} files (${listed}): move them into ${kind}/`;
}

function assertMessages(actual: string[], expected: (string | RegExp[])[]): void {
  assert.equal(actual.length, expected.length);
  for (const [index, line] of expected.entries()) {
    const message = actual[index] ?? '';
    if (typeof line === 'string') assert.equal(message, line);
    else for (const pattern of line) assert.match(message, pattern);
  }
}

describe('treeViolations', () => {
  it('a conforming tree has no violation', () => {
    const root = tree([
      'app/App.tsx',
      'app/globals.css',
      'shared/features/ui/lib/a.ts',
      'shared/features/ui/lib/b.ts',
      'features/feature/styles/a.css',
      'features/feature/styles/b.css',
      'features/feature/Feature.tsx',
    ]);
    assert.deepEqual(treeViolations(root), []);
  });

  it('an empty folder is reported', () => {
    assert.deepEqual(treeViolations(tree(['a.ts'], ['features/empty'])), [
      'src/features/empty is empty: delete it',
    ]);
  });

  it('two loose stylesheets, or one beside a styles/ folder, are reported', () => {
    assert.deepEqual(treeViolations(tree(['a.css', 'b.css'])), [
      looseFiles('src', 'styles', 2, 'a.css, b.css'),
    ]);
    assert.deepEqual(
      treeViolations(
        tree([
          'a.css',
          'shared/features/ui/a.css',
          'shared/features/ui/styles/b.css',
          'shared/features/ui/styles/c.css',
        ]),
      ),
      ['src/shared/features/ui has a styles/ folder: move a.css into it'],
    );
  });

  it('a CSS Module stays next to its component, outside of styles/', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'app/globals.css',
          'app/App.tsx',
          'app/App.module.css',
          'features/list/components/ListLayout.tsx',
          'features/list/components/ListLayout.module.css',
          'features/list/components/presenters/Item.tsx',
          'features/list/components/presenters/Item.module.css',
          'features/list/components/presenters/Input.tsx',
          'features/list/components/presenters/Input.module.css',
        ]),
      ),
      [],
    );
  });

  it('hooks, types, configs, stores and lib files follow the same rule as stylesheets', () => {
    assert.deepEqual(
      treeViolations(tree(['features/feature/useA.ts', 'features/feature/useB.tsx'])),
      [looseFiles('src/features/feature', 'hooks', 2, 'useA.ts, useB.tsx')],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'features/feature/useA.ts',
          'features/feature/hooks/useB.ts',
          'features/feature/hooks/useC.ts',
        ]),
      ),
      ['src/features/feature has a hooks/ folder: move useA.ts into it'],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'cartTypes.ts',
          'userTypes.ts',
          'CartConfig.ts',
          'UserConfig.ts',
          'cartStore.ts',
          'userStore.ts',
        ]),
      ),
      [
        looseFiles('src', 'types', 2, 'cartTypes.ts, userTypes.ts'),
        looseFiles('src', 'configs', 2, 'CartConfig.ts, UserConfig.ts'),
        looseFiles('src', 'stores', 2, 'cartStore.ts, userStore.ts'),
      ],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'features/feature/total.ts',
          'features/feature/Cart.ts',
          'features/feature/lib/a.ts',
          'features/feature/lib/b.ts',
        ]),
      ),
      ['src/features/feature has a lib/ folder: move Cart.ts, total.ts into it'],
    );
  });

  it('a single file of a kind stays at the root, and named files are not lib', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'features/feature/useA.ts',
          'features/feature/total.ts',
          'features/feature/cartTypes.ts',
          'features/feature/CartContent.ts',
          'features/feature/env.d.ts',
          'features/feature/Cart.tsx',
          'features/feature/HelpContent.tsx',
        ]),
      ),
      [],
    );
  });

  it('components go in components/, then orchestrators/ and presenters/ inside it', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'features/feature/Cart.tsx',
          'features/feature/CartContainer.tsx',
          'features/feature/main.tsx',
        ]),
      ),
      [looseFiles('src/features/feature', 'components', 2, 'Cart.tsx, CartContainer.tsx')],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'features/feature/Cart.tsx',
          'features/feature/components/Panel.tsx',
          'features/feature/components/RowContainer.tsx',
        ]),
      ),
      ['src/features/feature has a components/ folder: move Cart.tsx into it'],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'shared/features/ui/components/Layout.tsx',
          'shared/features/ui/components/Page.tsx',
          'shared/features/ui/components/Panel.tsx',
          'shared/features/ui/components/Row.tsx',
        ]),
      ),
      [
        looseFiles('src/shared/features/ui/components', 'orchestrators', 2, 'Layout.tsx, Page.tsx'),
        looseFiles('src/shared/features/ui/components', 'presenters', 2, 'Panel.tsx, Row.tsx'),
      ],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'shared/features/ui/components/Page.tsx',
          'shared/features/ui/components/Panel.tsx',
          'shared/features/ui/components/presenters/Row.tsx',
          'shared/features/ui/components/presenters/Cell.tsx',
        ]),
      ),
      ['src/shared/features/ui/components has a presenters/ folder: move Panel.tsx into it'],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'shared/features/ui/components/presenters/Panel.tsx',
          'shared/features/ui/components/presenters/Row.tsx',
          'shared/features/ui/components/orchestrators/PanelContainer.tsx',
          'shared/features/ui/components/orchestrators/RowContainer.tsx',
        ]),
      ),
      [],
    );
  });

  it('the kind folders can be replaced', () => {
    assert.deepEqual(
      treeViolations(tree(['features/a/server/b.ts', 'features/a/c.ts']), ['server']),
      ['src/features/a/server holds a single child: move it up one level and delete the folder'],
    );
    assertMessages(
      treeViolations(tree(['shared/features/ui/lib/a.ts', 'shared/features/ui/lib/b.ts']), [
        'server',
      ]),
      [[/^src\/shared\/features\/ui\/lib is not a kind folder: /u, ...FEATURE_KIND_REASON]],
    );
  });

  it('src/ holds app/, features/ and shared/, and app/ is free', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'main.tsx',
          'app/screens/home/index.tsx',
          'app/locales/en/common.json',
          'features/list/List.tsx',
          'shared/features/todos/todosStore.ts',
          'shared/features/text/normalize.ts',
        ]),
      ),
      [],
    );
    assertMessages(treeViolations(tree(['utils/a.ts', 'shared-features/todos/todos.ts'])), [
      [/^src\/shared-features /u, ...LAYER_REASON],
      [/^src\/utils /u, ...LAYER_REASON],
    ]);
  });

  it('a conforming tree with domains has no violation', () => {
    const root = tree([
      'app/App.tsx',
      'features/a/A.tsx',
      'domains/todos/features/list/List.tsx',
      'domains/todos/features/stats/Stats.tsx',
      'domains/todos/shared/features/todos/todos.ts',
      'domains/todos/domains/sub/features/m/M.tsx',
      'shared/features/theme/theme.ts',
      'shared/domains/images/features/picker/Picker.tsx',
      'shared/domains/images/shared/features/resize/resize.ts',
    ]);
    assert.deepEqual(treeViolations(root), []);
  });

  it('a domain holds features/, shared/ and domains/ only', () => {
    assertMessages(treeViolations(tree(['domains/todos/utils/x.ts'])), [
      [/^src\/domains\/todos\/utils /u, ...IN_DOMAIN_REASON],
    ]);
  });

  it('a file at the root of a domain, of a features/ or of a domains/ list is reported', () => {
    assertMessages(
      treeViolations(
        tree([
          'domains/todos/x.ts',
          'domains/todos/features/y.ts',
          'domains/todos/features/m/m.ts',
          'domains/todos/domains/z.ts',
          'domains/todos/domains/sub/features/n/n.ts',
          'features/w.ts',
          'features/a/a.ts',
        ]),
      ),
      [
        [/^src\/domains\/todos holds x\.ts/u, ...LAYER_ROOT_REASON],
        [/^src\/domains\/todos\/domains holds z\.ts/u, ...LAYER_ROOT_REASON],
        [/^src\/domains\/todos\/features holds y\.ts/u, ...LAYER_ROOT_REASON],
        [/^src\/features holds w\.ts/u, ...LAYER_ROOT_REASON],
      ],
    );
  });

  it('a shared/ holds features/ and domains/ only', () => {
    assertMessages(treeViolations(tree(['shared/todos/x.ts'])), [
      [/^src\/shared\/todos /u, ...IN_SHARED_REASON],
    ]);
    assertMessages(treeViolations(tree(['shared/x.ts', 'shared/features/a/a.ts'])), [
      [/^src\/shared holds x\.ts/u, ...SHARED_ROOT_REASON],
    ]);
  });

  it('a file at the root of a shared domain, or of a shared/ of a domain, is reported', () => {
    assertMessages(
      treeViolations(
        tree([
          'shared/domains/images/x.ts',
          'shared/domains/images/features/picker/p.ts',
          'domains/todos/features/m/m.ts',
          'domains/todos/shared/y.ts',
        ]),
      ),
      [
        [/^src\/domains\/todos\/shared holds y\.ts/u, ...SHARED_ROOT_REASON],
        [/^src\/shared\/domains\/images holds x\.ts/u, ...LAYER_ROOT_REASON],
      ],
    );
  });

  it('a feature holds no domains/ folder', () => {
    assertMessages(treeViolations(tree(['features/a/domains/d/features/m/x.ts'])), [
      [/^src\/features\/a\/domains is not a kind folder: /u, ...FEATURE_KIND_REASON],
    ]);
  });

  it('locales/ is allowed in a member of a domain and in a shared feature of a domain', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'domains/d/features/m/locales/en/m.json',
          'domains/d/features/m/M.tsx',
          'domains/d/shared/features/s/locales/en/s.json',
          'domains/d/shared/features/s/S.tsx',
        ]),
      ),
      [],
    );
    assertMessages(
      treeViolations(tree(['domains/d/locales/en/d.json', 'domains/d/features/m/M.tsx'])),
      [[/^src\/domains\/d\/locales /u, ...IN_DOMAIN_REASON]],
    );
  });

  it('a domain named shared or features is read as a name of the project', () => {
    assert.deepEqual(treeViolations(tree(['domains/shared/features/m/x.ts'])), []);
    assert.deepEqual(treeViolations(tree(['domains/features/features/m/x.ts'])), []);
    assert.deepEqual(treeViolations(tree(['domains/d/shared/features/s/x.ts'])), []);
    assert.deepEqual(treeViolations(tree(['domains/d/features/m/x.ts'])), []);
    assert.deepEqual(treeViolations(tree(['domains/d/domains/shared/features/m/x.ts'])), []);
  });

  it('a domain nested in a nested domain is a domain', () => {
    assert.deepEqual(treeViolations(tree(['domains/a/domains/b/domains/c/features/m/x.ts'])), []);
    assertMessages(treeViolations(tree(['domains/a/domains/b/domains/c/utils/x.ts'])), [
      [/^src\/domains\/a\/domains\/b\/domains\/c\/utils /u, ...IN_DOMAIN_REASON],
    ]);
  });

  it('kind folders inside a member of a domain follow the same rule', () => {
    assertMessages(
      treeViolations(tree(['domains/d/features/m/a.css', 'domains/d/features/m/b.css'])),
      [looseFiles('src/domains/d/features/m', 'styles', 2, 'a.css, b.css')],
    );
  });

  it('the files of app/ stay where the router reads them, whatever their kind or number', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'app/layout.tsx',
          'app/page.tsx',
          'app/sitemap.ts',
          'app/robots.ts',
          'app/manifest.ts',
          'app/globals.css',
          'app/print.css',
          'app/blog/[slug]/page.tsx',
          'app/blog/[slug]/opengraph-image.tsx',
          'app/blog/[slug]/sitemap.ts',
          'app/+middleware.ts',
          'app/hello+api.ts',
          'app/todos+api.ts',
        ]),
      ),
      [],
    );
    assert.deepEqual(treeViolations(tree(['app/page.tsx'], ['app/empty'])), [
      'src/app/empty is empty: delete it',
    ]);
  });

  it('a shared/ holds one folder per shared feature and no file, at any depth', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'shared/features/authentication/AuthenticationTypes.ts',
          'shared/features/authentication/signRequest.ts',
          'shared/features/errors/errorMessage.ts',
          'shared/features/todos/hooks/useTodos.ts',
          'shared/features/todos/hooks/useTodoStats.ts',
        ]),
      ),
      [],
    );
    assertMessages(
      treeViolations(
        tree([
          'shared/readEnv.ts',
          'shared/EnvTypes.ts',
          'shared/features/todos/todos.ts',
          'features/list/shared/format.ts',
          'features/list/shared/features/title/Title.tsx',
        ]),
      ),
      [
        [/^src\/features\/list\/shared holds format\.ts/u, ...SHARED_ROOT_REASON],
        [/^src\/shared holds EnvTypes\.ts, readEnv\.ts/u, ...SHARED_ROOT_REASON],
      ],
    );
    assertMessages(
      treeViolations(
        tree([
          'shared/features/ui/components/A.tsx',
          'shared/features/ui/components/http/client.ts',
        ]),
      ),
      [
        [
          /^src\/shared\/features\/ui\/components\/http is not a kind folder: /u,
          /src\/shared\/features\/ui\/components\/ holds its files and kind folders only$/u,
        ],
      ],
    );
  });

  it('a feature or a shared feature holds kind folders, features/ and shared/', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'features/list/listRoutes.ts',
          'features/list/features/editor/editor.ts',
          'features/list/shared/features/drafts/drafts.ts',
          'shared/features/todos/todosQueries.ts',
          'shared/features/todos/features/locking/lock.ts',
          'shared/features/todos/features/locking/features/renew/renew.ts',
          'shared/features/todos/shared/features/types/aTypes.ts',
          'shared/features/todos/shared/features/types/bTypes.ts',
        ]),
      ),
      [],
    );
    assertMessages(
      treeViolations(
        tree(['features/list/billing/invoice.ts', 'features/list/billing/BillingTypes.ts']),
      ),
      [[/^src\/features\/list\/billing is not a kind folder: /u, ...FEATURE_KIND_REASON]],
    );
    assertMessages(
      treeViolations(
        tree([
          'shared/features/todos/features/locking/parts/part.ts',
          'shared/features/todos/features/locking/lock.ts',
          'shared/features/todos/shared-features/drafts/drafts.ts',
        ]),
      ),
      [
        [
          /^src\/shared\/features\/todos\/features\/locking\/parts is not a kind folder: /u,
          ...FEATURE_KIND_REASON,
        ],
        [
          /^src\/shared\/features\/todos\/shared-features is not a kind folder: /u,
          ...FEATURE_KIND_REASON,
        ],
      ],
    );
  });

  it('server files: routes, services, queries and schemas follow the same rule', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'features/list/listRoutes.ts',
          'features/list/listService.ts',
          'features/list/ListSchemas.ts',
          'features/list/listQueries.ts',
        ]),
      ),
      [],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'features/list/listRoutes.ts',
          'features/list/adminRoutes.ts',
          'features/list/listService.ts',
        ]),
      ),
      [looseFiles('src/features/list', 'routes', 2, 'adminRoutes.ts, listRoutes.ts')],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'shared/features/todos/todosQueries.ts',
          'shared/features/todos/queries/aQueries.ts',
          'shared/features/todos/queries/bQueries.ts',
        ]),
      ),
      ['src/shared/features/todos has a queries/ folder: move todosQueries.ts into it'],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'features/a/aService.ts',
          'features/a/bService.ts',
          'features/a/AppSchemas.ts',
          'features/a/UserSchemas.ts',
        ]),
      ),
      [
        looseFiles('src/features/a', 'services', 2, 'aService.ts, bService.ts'),
        looseFiles('src/features/a', 'schemas', 2, 'AppSchemas.ts, UserSchemas.ts'),
      ],
    );
  });

  it('query key factories follow the same rule and are not lib', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'shared/features/todos/todosKeys.ts',
          'shared/features/todos/todosClient.ts',
          'shared/features/todos/todosSelectors.ts',
        ]),
      ),
      [],
    );
    assert.deepEqual(treeViolations(tree(['features/a/todosKeys.ts', 'features/a/notesKeys.ts'])), [
      looseFiles('src/features/a', 'keys', 2, 'notesKeys.ts, todosKeys.ts'),
    ]);
  });

  it('clients and workers follow the same rule, and env files are not lib', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'features/sync/syncService.ts',
          'features/sync/todoSyncClient.ts',
          'features/sync/todoReminderWorker.ts',
          'shared/features/env/appEnv.ts',
          'shared/features/env/openDatabase.ts',
        ]),
      ),
      [],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'features/a/githubClient.ts',
          'features/a/stripeClient.ts',
          'features/a/sweepWorker.ts',
          'features/a/queueWorker.ts',
        ]),
      ),
      [
        looseFiles('src/features/a', 'clients', 2, 'githubClient.ts, stripeClient.ts'),
        looseFiles('src/features/a', 'workers', 2, 'queueWorker.ts, sweepWorker.ts'),
      ],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'features/a/githubClient.ts',
          'features/a/clients/aClient.ts',
          'features/a/clients/bClient.ts',
        ]),
      ),
      ['src/features/a has a clients/ folder: move githubClient.ts into it'],
    );
  });

  it('a kind folder whose files all belong to one group keeps them', () => {
    assert.deepEqual(
      treeViolations(
        tree(['features/a/components/PageShell.tsx', 'features/a/components/Stack.tsx']),
      ),
      [],
    );
    assert.deepEqual(
      treeViolations(
        tree([
          'features/a/components/PageShell.tsx',
          'features/a/components/Stack.tsx',
          'features/a/components/ShellLayout.tsx',
        ]),
      ),
      [looseFiles('src/features/a/components', 'presenters', 2, 'PageShell.tsx, Stack.tsx')],
    );
  });
  it('a platform variant has the kind of its base and counts once with it', () => {
    assert.deepEqual(
      treeViolations(
        tree([
          'features/avatar/components/Avatar.tsx',
          'features/avatar/components/AvatarPhoto.tsx',
          'features/avatar/components/AvatarPhoto.web.tsx',
          'features/avatar/useScreenTitle.native.ts',
          'features/avatar/useScreenTitle.web.ts',
          'features/avatar/alert.ts',
          'features/avatar/alert.ios.ts',
          'features/avatar/alert.android.ts',
          'features/device/lib/deviceIdentity.ts',
          'features/device/lib/deviceIdentity.web.ts',
        ]),
      ),
      ['src/features/device/lib holds a single child: move it up one level and delete the folder'],
    );
  });

  it('the platforms can be replaced', () => {
    const root = tree(['features/a/alert.ts', 'features/a/alert.tv.ts']);
    assert.deepEqual(treeViolations(root), [
      looseFiles('src/features/a', 'lib', 2, 'alert.ts, alert.tv.ts'),
    ]);
    assert.deepEqual(treeViolations(root, undefined, { platforms: ['tv'] }), []);
  });

  it('a locales/ folder of a feature or a shared feature holds one folder per language', () => {
    const root = tree([
      'features/todo-list/locales/en/todoList.json',
      'features/todo-list/locales/fr-CA/todoList.json',
      'features/todo-list/TodoList.tsx',
      'shared/features/dates/locales/en/dates.json',
      'shared/features/dates/lib/a.ts',
      'shared/features/dates/lib/b.ts',
    ]);
    assert.deepEqual(treeViolations(root), []);
  });

  it('a locales/ folder with a single language holds a single child without being reported', () => {
    assert.deepEqual(
      treeViolations(
        tree(['features/todo-list/locales/en/todoList.json', 'features/todo-list/TodoList.tsx']),
      ),
      [],
    );
  });

  it('a locales/ folder at the root of src, or inside a kind folder, is reported', () => {
    assertMessages(treeViolations(tree(['locales/en/app.json'])), [
      [/^src\/locales /u, ...LAYER_REASON],
    ]);
    assertMessages(
      treeViolations(
        tree([
          'features/a/components/locales/en/a.json',
          'features/a/components/presenters/A.tsx',
          'features/a/components/presenters/B.tsx',
        ]),
      ),
      [
        [
          /^src\/features\/a\/components\/locales is not a kind folder: /u,
          /src\/features\/a\/components\/ holds its files and kind folders only$/u,
        ],
      ],
    );
  });

  it('a locales/ folder inside the router layer is left alone', () => {
    assert.deepEqual(
      treeViolations(tree(['app/App.tsx', 'app/locales/en/app.json', 'app/globals.css'])),
      [],
    );
  });

  it('a file next to the language folders, or a folder that is not a language, is reported', () => {
    assertMessages(
      treeViolations(
        tree([
          'features/a/locales/todoList.json',
          'features/a/locales/en/a.json',
          'features/a/locales/english/a.json',
        ]),
      ),
      [
        [/^src\/features\/a\/locales holds todoList\.json/u, LOCALES_REASON, /move it into one$/u],
        [
          /^src\/features\/a\/locales\/english is not a language folder/u,
          LOCALES_REASON,
          /named like en or fr-CA$/u,
        ],
      ],
    );
  });

  it('a language folder holds .json files only, and is not empty', () => {
    assertMessages(
      treeViolations(
        tree([
          'features/a/locales/en/a.json',
          'features/a/locales/en/a.ts',
          'features/a/locales/en/deep/b.json',
        ]),
      ),
      [
        [/^src\/features\/a\/locales\/en\/a\.ts is not a \.json file/u, JSON_ONLY_REASON],
        [/^src\/features\/a\/locales\/en\/deep is inside a language folder/u, JSON_ONLY_REASON],
      ],
    );
    assert.deepEqual(treeViolations(tree(['features/a/A.tsx'], ['features/a/locales/en'])), [
      'src/features/a/locales/en is empty: delete it',
    ]);
  });
});
