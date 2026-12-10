import { LEVEL_CHANGES } from '#src/features/stacks/configs/levelChangesConfig.ts';
import { LEVEL_OPTION } from '#src/features/stacks/configs/LevelConfig.ts';
import { PACKAGE_MANAGER_OPTION } from '#src/shared/features/stack/configs/PackageManagerConfig.ts';
import {
  SERVER_MOCKS_ADVICE,
  SERVER_MOCKS_ENTRY,
  SERVER_NO_UNIT_TESTS,
  WITHOUT_TEST_SUPPORT_ALIAS,
} from '#src/features/stacks/configs/noUnitTestsConfig.ts';
import type { FileEdit, Stack } from '#src/shared/features/stack/StackTypes.ts';
import { TEMPLATE_ONLY_DOCS } from '#src/features/stacks/configs/templateDocsConfig.ts';
import { readText } from '#src/features/stacks/lib/readText.ts';

const NPM_TEST_ROW = readText('fastify/npm-test-row.txt');
const ROW_ID_SENTENCE =
  " That is also why `src/domains/todos/shared/features/todos/todosQueries.ts` reads `row['id']`.";
const IN_MEMORY_TEST_ROW = readText('fastify/npm-test-row-memory.txt');
const VERIFICATIONS = 'docs/reference/verifications.md';
const BUILD_APP_TEST = 'test/unit/app/buildApp.test.ts';
const TODO_LIST_SERVICE_TEST =
  'test/integration/domains/todos/features/todo-list/todoListService.test.ts';
const TODO_STATS_SERVICE_TEST =
  'test/integration/domains/todos/features/todo-stats/todoStatsService.test.ts';
const TODOS_QUERIES_TEST = 'test/unit/domains/todos/shared/features/todos/todosQueries.test.ts';
const LIST_SERVICE_IMPORT = readText('fastify/todo-list-service-import.txt');
const QUERIES_IMPORT = readText('fastify/todos-queries-import.txt');
const BUILD_APP_TEST_WITHOUT_DATABASE: FileEdit[] = [
  {
    file: BUILD_APP_TEST,
    replace: "import { describe, it, mock } from 'node:test';",
    with: "import { describe, it } from 'node:test';",
  },
  {
    file: BUILD_APP_TEST,
    replace: readText('fastify/build-app-test-double.txt'),
    with: "import { buildApp } from '#src/app/buildApp.ts';\n\n",
  },
  { file: BUILD_APP_TEST, replace: "databasePath: '/missing/todos.db', ", with: '', all: true },
];
const DATABASE_SYNC_IMPORT = "import { DatabaseSync } from 'node:sqlite';";
const HTTP_SERVER = 'src/features/http-server/createHttpServer.ts';
const APP_FEATURES = 'src/app/appFeatures.ts';
const APP_TYPES = 'src/app/AppTypes.ts';
const SERVICES = [
  'src/domains/todos/features/todo-list/todoListService.ts',
  'src/domains/todos/features/todo-stats/todoStatsService.ts',
];
const EMPTY_MEMORY_STORE = readText('fastify/empty-memory-store.txt');
const DATABASE_DRIVER_SENTENCES = [
  'docs/concepts/architecture.md',
  'docs/reference/verifications.md',
].map((file) => ({
  file,
  replace: 'queries, `src/features/database/` and the tests',
  with: 'queries and the tests',
}));

export const fastifyStack: Stack = {
  id: 'fastify',
  label: 'Fastify API',
  directory: 'templates/fastify',
  options: [
    LEVEL_OPTION,
    { id: 'example', message: 'Keep the todo list API example?', default: true },
    { id: 'swagger', message: 'Serve a Swagger UI on /docs?', default: true },
    {
      id: 'database',
      message: 'Use SQLite (node:sqlite)? Without it, the example keeps its todos in memory.',
      default: true,
    },
    { id: 'unit-tests', message: 'Add unit tests (node:test)?', default: true },
    {
      id: 'claude-hook',
      message: 'Add the Claude Code hook that lints each edited file?',
      default: true,
      independent: true,
    },
    { id: 'ci', message: 'Add the GitHub Actions workflow?', default: true, independent: true },
    PACKAGE_MANAGER_OPTION,
  ],
  changes: [
    ...LEVEL_CHANGES,
    {
      when: {},
      remove: ['CHANGELOG.md'],
      edits: [{ file: 'README.md', replace: '# template-fastify\n', with: '# __PROJECT_NAME__\n' }],
    },
    TEMPLATE_ONLY_DOCS,
    {
      when: { example: false },
      remove: [
        'src/domains',
        'test/support/createTestServer.ts',
        'test/support/fakeTodoServices.ts',
        'docs/reference/endpoints.md',
      ],
      edits: [
        { file: APP_FEATURES, dropLines: '#src/domains/todos/features/todo-' },
        { file: APP_FEATURES, dropLines: 'Routes(create' },
        { file: APP_FEATURES, replace: 'return [\n  ];', with: 'return [];' },
        {
          file: HTTP_SERVER,
          replace: "'Todos API'",
          with: "'__PROJECT_NAME__'",
          all: true,
        },
        { file: 'README.md', dropLines: 'The example is the todo list API' },
        { file: 'README.md', dropLines: 'docs/reference/endpoints.md' },
        {
          file: 'docs/reference/layout.md',
          replace: readText('fastify/layout-md-replace.txt'),
          with: '',
        },
        {
          file: 'docs/reference/commands.md',
          replace: NPM_TEST_ROW,
          with: '`node:test` on `test/unit/` and `test/integration/`: the app through `inject()`',
        },
        {
          file: 'docs/guides/start-your-own-api.md',
          dropLines: '1. Delete `src/domains/todos/`',
        },
        {
          file: 'docs/guides/start-your-own-api.md',
          replace: '2. Add a feature with its routes',
          with: '1. Add a feature with its routes',
        },
        {
          file: 'AGENTS.md',
          replace: ' The todo example is the domain `src/domains/todos/`.',
          with: '',
        },
        {
          file: 'AGENTS.md',
          replace: 'is replaced by a fake from `test/support/fakeTodoServices.ts`, typed',
          with: 'is replaced by a fake kept in `test/support/`, typed',
        },
        { file: 'AGENTS.md', replace: ' (see `todoListService.test.ts`)', with: '' },
        {
          file: 'docs/guides/start-your-own-api.md',
          replace: '3. Run `npm run check` often',
          with: '2. Run `npm run check` often',
        },
        { file: VERIFICATIONS, replace: ROW_ID_SENTENCE, with: '' },
        { file: VERIFICATIONS, dropLines: '| Queries (' },
        { file: VERIFICATIONS, dropLines: '| Routes |' },
        { file: VERIFICATIONS, dropLines: '| Service |' },
        {
          file: 'docs/concepts/architecture.md',
          replace: readText('fastify/architecture-md-replace.txt'),
          with: ' Only queries run SQL.',
        },
      ],
    },
    {
      when: { example: false, swagger: true },
      overlay: 'skeleton-swagger',
    },
    {
      when: { example: false, swagger: false },
      overlay: 'skeleton-no-swagger',
    },
    {
      when: { example: true, swagger: false },
      overlay: 'example-no-swagger',
      edits: [
        {
          file: 'docs/reference/endpoints.md',
          replace:
            ', serialize the output and produce the OpenAPI document served on `/docs/json`.',
          with: ' and serialize the output.',
        },
      ],
    },
    {
      when: { swagger: false },
      remove: ['src/features/http-server/swaggerTheme.css'],
      edits: [
        { file: HTTP_SERVER, dropLines: 'readFileSync' },
        { file: HTTP_SERVER, dropLines: '@fastify/swagger' },
        {
          file: HTTP_SERVER,
          replace: readText('fastify/replace-144.txt'),
          with: readText('fastify/with-145.txt'),
        },
        { file: HTTP_SERVER, dropLines: 'jsonSchemaTransform' },
        { file: HTTP_SERVER, dropLines: 'SWAGGER_THEME' },
        { file: HTTP_SERVER, dropLines: 'server.register(swagger' },
        { file: HTTP_SERVER, dropLines: 'openapi: { info:' },
        { file: HTTP_SERVER, dropLines: "routePrefix: '/docs'" },
        { file: HTTP_SERVER, replace: '\n\n  });\n  });\n', with: '\n' },
        { file: HTTP_SERVER, replace: 'export async function', with: 'export function' },
        {
          file: 'src/app/buildApp.ts',
          replace: 'await createHttpServer(',
          with: 'createHttpServer(',
        },
        { file: 'README.md', replace: ', and the Swagger UI on `/docs`.', with: '.' },
        {
          file: 'docs/reference/layout.md',
          replace: 'the server and its Swagger UI live in',
          with: 'the server lives in',
        },
        {
          file: 'docs/reference/verifications.md',
          replace: 'the full wiring and the OpenAPI document',
          with: 'the full wiring',
        },
      ],
      removeDependencies: ['@fastify/swagger-ui'],
    },
    {
      when: { example: true, database: false },
      overlay: 'memory-store',
      remove: ['src/domains/todos/shared/features/todos/TodosSqlConfig.ts'],
      edits: [
        ...[TODOS_QUERIES_TEST, TODO_LIST_SERVICE_TEST, TODO_STATS_SERVICE_TEST].map((file) => ({
          file,
          dropLines: DATABASE_SYNC_IMPORT,
        })),
        {
          file: TODOS_QUERIES_TEST,
          replace: "  return createTodosQueries(new DatabaseSync(':memory:'));\n",
          with: `${EMPTY_MEMORY_STORE}  return todos;\n`,
        },
        {
          file: TODO_LIST_SERVICE_TEST,
          replace: LIST_SERVICE_IMPORT,
          with: `${LIST_SERVICE_IMPORT}${QUERIES_IMPORT}`,
        },
        {
          file: TODO_LIST_SERVICE_TEST,
          replace: readText('fastify/todo-list-service-test-replace.txt'),
          with: readText('fastify/todo-list-service-test-with.txt'),
        },
        {
          file: TODO_LIST_SERVICE_TEST,
          replace: 'serviceOnEmptyDatabase',
          with: 'serviceOnEmptyStore',
          all: true,
        },
        {
          file: TODO_STATS_SERVICE_TEST,
          replace: readText('fastify/todo-stats-service-test-replace.txt'),
          with: readText('fastify/todo-stats-service-test-with.txt'),
        },
        {
          file: TODO_STATS_SERVICE_TEST,
          replace: '    const todos = createTodosQueries(database);\n',
          with: '',
        },
        ...SERVICES.flatMap((file) => [
          {
            file,
            replace: '(database: Parameters<typeof createTodosQueries>[0])',
            with: '()',
          },
          { file, replace: 'createTodosQueries(database)', with: 'createTodosQueries()' },
        ]),
        { file: APP_FEATURES, replace: 'Service(database)', with: 'Service()', all: true },
        { file: APP_FEATURES, replace: '(database) =>', with: '() =>', all: true },
        {
          file: 'docs/reference/layout.md',
          replace: 'the only file that runs SQL on the todos table',
          with: 'which keeps the todos in memory',
        },
        { file: 'docs/reference/commands.md', replace: NPM_TEST_ROW, with: IN_MEMORY_TEST_ROW },
        { file: VERIFICATIONS, replace: ROW_ID_SENTENCE, with: '' },
        {
          file: VERIFICATIONS,
          replace: 'the SQL, on a `:memory:` database',
          with: 'the in-memory store',
        },
        {
          file: VERIFICATIONS,
          replace: 'a service with its real queries, on a `:memory:` database',
          with: 'a service with its real queries, on an emptied in-memory store',
        },
      ],
    },
    {
      when: { database: false },
      remove: ['src/features/database'],
      discard: ['test/support/mocks'],
      removeKnipEntries: [SERVER_MOCKS_ENTRY],
      edits: [
        { file: 'src/app/buildApp.ts', dropLines: 'openDatabase' },
        { file: 'src/app/buildApp.ts', dropLines: 'database.close()' },
        { file: 'src/app/buildApp.ts', replace: 'routes(database)', with: 'routes()' },
        {
          file: APP_TYPES,
          replace: '(database: ReturnType<typeof openDatabase>) =>',
          with: '() =>',
        },
        { file: APP_TYPES, dropLines: 'import type { openDatabase }' },
        {
          file: 'src/app/buildApp.ts',
          replace: '{ databasePath, logLevel }',
          with: '{ logLevel }',
        },
        ...BUILD_APP_TEST_WITHOUT_DATABASE,
        {
          file: APP_TYPES,
          replace: ' & { databasePath: string }',
          with: '',
        },
        { file: 'src/shared/features/env/EnvTypes.ts', dropLines: 'databasePath' },
        { file: 'src/shared/features/env/readEnv.ts', dropLines: 'DATABASE_PATH: z' },
        {
          file: 'src/shared/features/env/readEnv.ts',
          dropLines: 'databasePath: env.DATABASE_PATH',
        },
        {
          file: 'test/unit/shared/features/env/readEnv.test.ts',
          dropLines: "databasePath: 'todos.db'",
        },
        {
          file: 'test/unit/shared/features/env/readEnv.test.ts',
          replace: readText('fastify/read-env-test-ts-replace.txt'),
          with: readText('fastify/read-env-test-ts-with.txt'),
        },
        { file: 'README.md', dropLines: '| `DATABASE_PATH` |' },
        {
          file: 'docs/reference/layout.md',
          replace: 'composes the features: server, database, routes',
          with: 'composes the features: server, routes',
        },
        {
          file: 'docs/reference/layout.md',
          replace: ', the connection in `src/features/database/`.',
          with: '.',
        },
        {
          file: 'docs/reference/layout.md',
          replace: readText('fastify/layout-md-replace-2.txt'),
          with: ' and build their queries with `createTodosQueries()`.',
        },
        {
          file: 'docs/concepts/architecture.md',
          replace: '(`createTodoListService(database)`)',
          with: '(`createTodoListService()`)',
        },
        {
          file: 'docs/concepts/architecture.md',
          replace: ', with the database that `src/app/buildApp.ts` opens.',
          with: '.',
        },
        {
          file: 'docs/concepts/architecture.md',
          replace: 'builds its own queries from the database it gets.',
          with: 'builds its own queries.',
        },
        {
          file: 'docs/concepts/architecture.md',
          replace: readText('fastify/architecture-md-test-replace.txt'),
          with: readText('fastify/architecture-md-test-with.txt'),
        },
        ...DATABASE_DRIVER_SENTENCES,
        {
          file: 'AGENTS.md',
          replace: '(see `buildApp.test.ts`; `npm test` passes',
          with: '(`npm test` passes',
        },
        {
          file: VERIFICATIONS,
          replace: ', with the database opening replaced by a double',
          with: '',
        },
        {
          file: VERIFICATIONS,
          replace: readText('fastify/verifications-md-double-replace.txt'),
          with: '. It is a function declaration with',
        },
        {
          file: VERIFICATIONS,
          replace: 'knip reads `test/support/mocks/` as entries.',
          with: SERVER_MOCKS_ADVICE,
        },
      ],
    },
    {
      when: { database: false, example: false, 'unit-tests': true },
      edits: WITHOUT_TEST_SUPPORT_ALIAS,
    },
    {
      when: { database: false, example: true, swagger: true },
      edits: [{ file: BUILD_APP_TEST, replace: ' on a doubled database', with: '' }],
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
        {
          file: 'docs/reference/verifications.md',
          replace: 'runs locally, in the pre-commit hook and in CI.',
          with: 'runs locally and in the pre-commit hook.',
        },
      ],
    },
    ...SERVER_NO_UNIT_TESTS,
  ],
  nextSteps: () => ['npm run dev'],
};
