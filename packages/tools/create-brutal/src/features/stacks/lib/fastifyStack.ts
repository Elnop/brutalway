import { LEVEL_CHANGES } from '#src/features/stacks/configs/levelChangesConfig.ts';
import { LEVEL_OPTION } from '#src/features/stacks/configs/LevelConfig.ts';
import { PACKAGE_MANAGER_OPTION } from '#src/shared/features/stack/configs/PackageManagerConfig.ts';
import { SERVER_NO_UNIT_TESTS } from '#src/features/stacks/configs/noUnitTestsConfig.ts';
import type { FileEdit, Stack } from '#src/shared/features/stack/StackTypes.ts';
import { TEMPLATE_ONLY_DOCS } from '#src/features/stacks/configs/templateDocsConfig.ts';
import { fillText } from '#src/features/stacks/lib/fillText.ts';
import { readText } from '#src/features/stacks/lib/readText.ts';

const NPM_TEST_ROW = '`node:test`: queries on an in-memory database, routes through `inject()`';
const ROW_ID_SENTENCE =
  " That is also why `src/domains/todos/shared/features/todos/todosQueries.ts` reads `row['id']`.";
const MEMORY_TODOS = 'test/support/memoryTodos.ts';
const TEST_SUPPORT_ALIAS: FileEdit = {
  file: 'package.json',
  replace: '"#src/*": "./src/*",\n    "#test-support/*": "./test/support/*"',
  with: '"#src/*": "./src/*"',
};
const ADD_WITH_FIRST_HELPER = readText('fastify/add-with-first-helper.txt');
const VERIFICATIONS = 'docs/reference/verifications.md';
const TEST_SUPPORT_ALIAS_DOC: FileEdit = {
  file: VERIFICATIONS,
  replace: ', and `#test-support/` in `test/support/`)',
  with: ', and `#test-support/` once you add it for `test/support/`)',
};
const TEST_FILES_OPENING_A_DATABASE = [
  'test/unit/domains/todos/shared/features/todos/todosQueries.test.ts',
  MEMORY_TODOS,
];
const HTTP_SERVER = 'src/features/http-server/createHttpServer.ts';
const APP_CONFIG = 'src/app/AppConfig.ts';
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
      when: { example: true, 'unit-tests': false },
      edits: [TEST_SUPPORT_ALIAS, TEST_SUPPORT_ALIAS_DOC],
    },
    {
      when: { example: false, 'unit-tests': true },
      edits: [
        {
          file: 'AGENTS.md',
          replace: 'is imported through `#test-support/`:',
          with: `is imported through a \`#test-support/*\` ${ADD_WITH_FIRST_HELPER}:`,
        },
        {
          file: VERIFICATIONS,
          replace: 'import it through `#test-support/`.',
          with: `import it through \`#test-support/\`, ${ADD_WITH_FIRST_HELPER}.`,
        },
      ],
    },
    {
      when: { example: false },
      remove: ['src/domains', 'test/support', 'docs/reference/endpoints.md'],
      edits: [
        TEST_SUPPORT_ALIAS,
        TEST_SUPPORT_ALIAS_DOC,
        { file: APP_CONFIG, dropLines: '#src/domains/todos/features/todo-' },
        { file: APP_CONFIG, dropLines: 'Routes(create' },
        { file: APP_CONFIG, replace: '= [\n];', with: '= [];' },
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
          with: '`node:test`, routes through `inject()`',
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
          file: 'docs/guides/start-your-own-api.md',
          replace: '3. Run `npm run check` often',
          with: '2. Run `npm run check` often',
        },
        { file: 'docs/reference/verifications.md', replace: ROW_ID_SENTENCE, with: '' },
        { file: 'docs/reference/verifications.md', dropLines: '| Queries (' },
        { file: 'docs/reference/verifications.md', dropLines: '| Routes |' },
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
        ...TEST_FILES_OPENING_A_DATABASE.map((file) => ({
          file,
          dropLines: "import { DatabaseSync } from 'node:sqlite';",
        })),
        {
          file: 'test/unit/domains/todos/shared/features/todos/todosQueries.test.ts',
          replace: "  return createTodosQueries(new DatabaseSync(':memory:'));\n",
          with: `${EMPTY_MEMORY_STORE}  return todos;\n`,
        },
        {
          file: MEMORY_TODOS,
          replace: readText('fastify/replace-189.txt'),
          with: fillText('fastify/memory-services-return.txt', {
            emptyMemoryStore: EMPTY_MEMORY_STORE,
          }),
        },
        ...SERVICES.flatMap((file) => [
          {
            file,
            replace: '(database: Parameters<typeof createTodosQueries>[0])',
            with: '()',
          },
          { file, replace: 'createTodosQueries(database)', with: 'createTodosQueries()' },
        ]),
        { file: APP_CONFIG, replace: 'Service(database)', with: 'Service()', all: true },
        { file: APP_CONFIG, replace: '(database) =>', with: '() =>', all: true },
        {
          file: 'docs/reference/layout.md',
          replace: 'the only file that runs SQL on the todos table',
          with: 'which keeps the todos in memory',
        },
        {
          file: 'docs/reference/commands.md',
          replace: NPM_TEST_ROW,
          with: '`node:test`: queries, routes through `inject()`',
        },
        { file: 'docs/reference/verifications.md', replace: ROW_ID_SENTENCE, with: '' },
        {
          file: 'docs/reference/verifications.md',
          replace: 'the SQL, on a `:memory:` database',
          with: 'the in-memory store',
        },
        {
          file: 'docs/reference/verifications.md',
          replace: 'its service on a `:memory:` database from `memoryTodos()`',
          with: 'its service on an emptied in-memory store from `memoryTodos()`',
        },
      ],
    },
    {
      when: { database: false },
      remove: ['src/features/database'],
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
        {
          file: 'test/unit/app/buildApp.test.ts',
          replace: "databasePath: ':memory:', ",
          with: '',
          all: true,
        },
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
          replace: 'A test builds the service on a `:memory:` database and nothing else.',
          with: 'A test builds the service and nothing else.',
        },
        ...DATABASE_DRIVER_SENTENCES,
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
