import { LEVEL_CHANGES } from '#src/features/stacks/configs/levelChangesConfig.ts';
import { LEVEL_OPTION } from '#src/features/stacks/configs/LevelConfig.ts';
import { PACKAGE_MANAGER_OPTION } from '#src/shared/stack/configs/PackageManagerConfig.ts';
import { SERVER_NO_UNIT_TESTS } from '#src/features/stacks/configs/noUnitTestsConfig.ts';
import { sharedFolderDocs } from '#src/features/stacks/lib/sharedFolderDocs.ts';
import type { Stack } from '#src/shared/stack/StackTypes.ts';
import { TEMPLATE_ONLY_DOCS } from '#src/features/stacks/configs/templateDocsConfig.ts';
import { readText } from '#src/features/stacks/lib/readText.ts';

const BIN_SENTENCE = readText('package/bin-sentence.txt');
const EXPORT_SENTENCE = readText('package/export-sentence.txt');
const BIN_ENTRY = '"todo": "./dist/todo.js"';
const BIN_LAYOUT_LINE = '  todo.ts           bin: the todo command';
const EXPORT_LAYOUT_LINE = '  todos.ts          the "." export';
const NAMED_ENTRIES = readText('package/named-entries.txt');
const README_COMMAND = readText('package/readme-command.txt');

export const packageStack: Stack = {
  id: 'package',
  label: 'npm package (library and CLI)',
  directory: 'templates/package',
  projectVersion: '0.1.0',
  options: [
    LEVEL_OPTION,
    { id: 'example', message: 'Keep the todo list example?', default: true },
    { id: 'bin', message: 'Ship a command (bin) next to the export?', default: true },
    {
      id: 'release',
      message: 'Publish to npm with changesets and a GitHub workflow?',
      default: true,
    },
    { id: 'unit-tests', message: 'Add unit tests (node:test)?', default: true },
    {
      id: 'claude-hook',
      message: 'Add the Claude Code hook that lints each edited file?',
      default: true,
      independent: true,
    },
    {
      id: 'ci',
      message: 'Add the GitHub Actions workflow that runs the checks?',
      default: true,
      independent: true,
    },
    PACKAGE_MANAGER_OPTION,
  ],
  changes: [
    ...LEVEL_CHANGES,
    {
      when: {},
      remove: ['CHANGELOG.md'],
      edits: [
        { file: 'README.md', replace: '# template-package\n', with: '# __PROJECT_NAME__\n' },
        {
          file: 'README.md',
          replace: "from 'template-package';",
          with: "from '__PROJECT_NAME__';",
        },
        { file: 'package.json', dropLines: '"private": true' },
      ],
    },
    TEMPLATE_ONLY_DOCS,
    {
      when: { bin: false },
      edits: [
        { file: 'package.json', replace: `  "bin": {\n    ${BIN_ENTRY}\n  },\n`, with: '' },
        { file: 'tsdown.config.ts', replace: "'src/todo.ts', ", with: '' },
        { file: 'README.md', dropLines: 'node src/todo.ts' },
        { file: 'docs/reference/layout.md', dropLines: BIN_LAYOUT_LINE },
        {
          file: 'docs/reference/layout.md',
          replace: 'listed in `bin` or `exports` of `package.json`',
          with: 'listed in `exports` of `package.json`',
        },
        { file: 'docs/concepts/architecture.md', replace: BIN_SENTENCE, with: '' },
        { file: 'docs/reference/verifications.md', dropLines: '| Bin |' },
      ],
    },
    {
      when: { example: true, bin: false },
      remove: ['src/todo.ts'],
      edits: [
        {
          file: 'package.json',
          replace: ', as a library and as the todo command.',
          with: ', as a library.',
        },
        {
          file: 'README.md',
          replace: ', and installs a `todo` command that calls them.',
          with: '.',
        },
        { file: 'README.md', replace: README_COMMAND, with: '' },
        {
          file: 'docs/concepts/architecture.md',
          replace: NAMED_ENTRIES,
          with: ', named after what it is (`src/todos.ts` for the `"."` export),',
        },
      ],
    },
    {
      when: { example: false },
      remove: ['src/features', 'src/shared', 'src/todo.ts', 'src/todos.ts'],
      edits: [
        { file: 'package.json', dropLines: '"description": "A todo list' },
        { file: 'package.json', replace: '"./dist/todos.d.ts"', with: '"./dist/greet.d.ts"' },
        { file: 'package.json', replace: '"./dist/todos.js"', with: '"./dist/greet.js"' },
        { file: 'tsdown.config.ts', replace: "'src/todos.ts'", with: "'src/greet.ts'" },
        { file: 'README.md', dropLines: 'The example is the todo list' },
        { file: 'README.md', dropSection: '## The example' },
        {
          file: 'docs/reference/commands.md',
          replace: '`node:test`: each feature, then each entry point end to end',
          with: '`node:test`: each entry point end to end',
        },
        {
          file: 'docs/reference/layout.md',
          replace: EXPORT_LAYOUT_LINE,
          with: '  greet.ts          the "." export',
        },
        {
          file: 'docs/reference/layout.md',
          replace: readText('package/layout-md-replace.txt'),
          with: '',
        },
        { file: 'docs/guides/start-your-own-package.md', dropLines: '1. Delete `src/features/`' },
        { file: 'docs/guides/start-your-own-package.md', dropLines: '2. Rename the entry points' },
        {
          file: 'docs/guides/start-your-own-package.md',
          replace: '3. Add a feature per thing',
          with: '1. Add a feature per thing',
        },
        {
          file: 'docs/guides/start-your-own-package.md',
          replace: '4. Run `npm run check` often',
          with: '2. Run `npm run check` often',
        },
        {
          file: 'docs/concepts/architecture.md',
          replace: ' The example needs no runtime dependency.',
          with: '',
        },
        {
          file: 'docs/concepts/architecture.md',
          replace: EXPORT_SENTENCE,
          with: ' `test/unit/greet.test.ts` checks the names the export offers and calls them.',
        },
        { file: 'docs/reference/verifications.md', dropLines: '| Feature |' },
        { file: 'docs/reference/verifications.md', dropLines: '| Shared feature |' },
        {
          file: 'docs/reference/verifications.md',
          replace:
            'the names the export offers, called together on one file | `test/unit/todos.test.ts`',
          with: 'the names the export offers, called once | `test/unit/greet.test.ts`',
        },
      ],
      overlay: 'skeleton',
      keep: ['src/features'],
    },
    sharedFolderDocs([
      'AGENTS.md',
      'docs/reference/layout.md',
      'docs/reference/verifications.md',
      'docs/concepts/architecture.md',
      'docs/guides/start-your-own-package.md',
    ]),
    {
      when: { example: false, bin: true },
      overlay: 'skeleton-bin',
      edits: [
        { file: 'package.json', replace: BIN_ENTRY, with: '"__PROJECT_NAME__": "./dist/cli.js"' },
        { file: 'tsdown.config.ts', replace: "'src/todo.ts'", with: "'src/cli.ts'" },
        {
          file: 'README.md',
          replace: 'node src/todo.ts add Buy milk\nnode src/todo.ts list\n',
          with: 'node src/cli.ts\n',
        },
        {
          file: 'docs/reference/layout.md',
          replace: BIN_LAYOUT_LINE,
          with: '  cli.ts            bin: the __PROJECT_NAME__ command',
        },
        {
          file: 'docs/concepts/architecture.md',
          replace: NAMED_ENTRIES,
          with: readText('package/architecture-md-with.txt'),
        },
        {
          file: 'docs/concepts/architecture.md',
          replace: BIN_SENTENCE,
          with: readText('package/architecture-md-with-2.txt'),
        },
        {
          file: 'docs/reference/verifications.md',
          replace: readText('package/verifications-md-replace.txt'),
          with: '`node src/cli.ts`: exact output, exit code | `test/unit/cli.test.ts`',
        },
      ],
    },
    {
      when: { example: false, bin: false },
      edits: [
        {
          file: 'docs/concepts/architecture.md',
          replace: NAMED_ENTRIES,
          with: ', named after what it is (`src/greet.ts` for the `"."` export),',
        },
      ],
    },
    {
      when: { release: false },
      remove: ['.changeset', '.github/workflows/release.yml', 'docs/guides/publish.md'],
      edits: [
        { file: 'docs/reference/commands.md', dropLines: '| `npm run release` |' },
        { file: 'README.md', dropLines: 'docs/guides/publish.md' },
        { file: 'AGENTS.md', dropLines: 'comes with a changeset' },
        { file: 'docs/concepts/architecture.md', dropSection: '## Releases from changesets' },
      ],
      removeScripts: ['release'],
      removeDependencies: ['@changesets/cli'],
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
      remove: ['.github/workflows/ci.yml'],
      edits: [
        {
          file: 'docs/reference/verifications.md',
          replace: 'runs locally, in the pre-commit hook and in CI.',
          with: 'runs locally and in the pre-commit hook.',
        },
      ],
    },
    {
      when: { ci: false, release: false },
      remove: ['.github'],
    },
    ...SERVER_NO_UNIT_TESTS,
    {
      when: { example: false, 'unit-tests': false },
      edits: [
        {
          file: 'package.json',
          replace: '  "imports": {\n    "#src/*": "./src/*"\n  },\n',
          with: '',
        },
      ],
    },
    {
      when: { 'unit-tests': false, release: true },
      edits: [
        { file: '.github/workflows/release.yml', dropLines: '      - run: npm test' },
        {
          file: 'docs/guides/publish.md',
          replace: 'after `npm run check` and `npm test`,',
          with: 'after `npm run check`,',
        },
      ],
    },
  ],
  nextSteps: (answers) => [answers['unit-tests'] === false ? 'npm run check' : 'npm test'],
};
