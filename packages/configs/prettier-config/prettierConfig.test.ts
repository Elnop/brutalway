import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';

const PACKAGE_ROOT = import.meta.dirname;
const NODE_MODULES = join(PACKAGE_ROOT, 'node_modules');
const PRETTIER = join(NODE_MODULES, '.bin', 'prettier');

function linkDependencies(root: string): void {
  const modules = join(root, 'node_modules');
  mkdirSync(join(modules, '@brutalway'), { recursive: true });
  for (const entry of readdirSync(NODE_MODULES)) {
    symlinkSync(join(NODE_MODULES, entry), join(modules, entry));
  }
  symlinkSync(PACKAGE_ROOT, join(modules, '@brutalway', 'prettier-config'));
}

function project(config: string, files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'prettier-config-'));
  linkDependencies(root);
  const all: Record<string, string> = {
    'package.json': JSON.stringify({ name: 'fixture', prettier: config }),
    ...files,
  };
  for (const [path, content] of Object.entries(all)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

function format(root: string, file: string): string {
  const result = spawnSync(PRETTIER, [file], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

const LONG_ARGUMENTS = [
  'firstArgumentName',
  'secondArgumentName',
  'thirdArgumentName',
  'fourthArgumentName',
];
const TOO_LONG_ARGUMENTS = Array.from({ length: 12 }, (_, index) => `argumentNumber${index}`);
const LONG_CALL = `register(${LONG_ARGUMENTS.join(', ')});\n`;
const TOO_LONG_CALL = `register(${TOO_LONG_ARGUMENTS.join(', ')});\n`;

const THEME = '@import "tailwindcss";\n@theme {\n  --color-ink: #111111;\n}\n';
const CARD = 'export const Card = () => <div className="p-4 bg-ink flex" />;\n';

describe('@brutalway/prettier-config', () => {
  it('writes single quotes and keeps a line up to 100 columns, past the 80 of Prettier', () => {
    const root = project('@brutalway/prettier-config', {
      'main.ts': `const greeting = "hello";\n${LONG_CALL}`,
    });
    assert.ok(LONG_CALL.length > 80 && LONG_CALL.length <= 100);
    assert.equal(format(root, 'main.ts'), `const greeting = 'hello';\n${LONG_CALL}`);
  });

  it('breaks a line over 100 columns and puts a trailing comma after the last argument', () => {
    const root = project('@brutalway/prettier-config', { 'main.ts': TOO_LONG_CALL });
    const expected = `register(\n${TOO_LONG_ARGUMENTS.map((name) => `\t${name},\n`).join('')});\n`;
    assert.ok(TOO_LONG_CALL.length > 100);
    assert.equal(format(root, 'main.ts'), expected);
  });

  it('indents code with tabs and Markdown and YAML with spaces', () => {
    const root = project('@brutalway/prettier-config', {
      'main.ts': 'if (ready) {\n  start();\n}\n',
      'list.md': '- item\n  - nested\n',
      'workflow.yml': 'jobs:\n  build:\n    steps: []\n',
    });
    assert.equal(format(root, 'main.ts'), 'if (ready) {\n\tstart();\n}\n');
    assert.equal(format(root, 'list.md'), '- item\n  - nested\n');
    assert.equal(format(root, 'workflow.yml'), 'jobs:\n  build:\n    steps: []\n');
  });

  it('leaves Tailwind classes in their order without the tailwind variant', () => {
    const root = project('@brutalway/prettier-config', {
      'src/app/globals.css': THEME,
      'Card.tsx': CARD,
    });
    assert.equal(format(root, 'Card.tsx'), CARD);
  });

  it('sorts Tailwind classes with the tailwind variant, custom tokens included', () => {
    const root = project('@brutalway/prettier-config/tailwind', {
      'src/app/globals.css': THEME,
      'Card.tsx': CARD,
    });
    assert.equal(
      format(root, 'Card.tsx'),
      'export const Card = () => <div className="flex bg-ink p-4" />;\n',
    );
  });

  it('keeps the classes the theme does not know in front', () => {
    const root = project('@brutalway/prettier-config/tailwind', {
      'src/app/globals.css': '@import "tailwindcss";\n',
      'Card.tsx': CARD,
    });
    assert.equal(
      format(root, 'Card.tsx'),
      'export const Card = () => <div className="bg-ink flex p-4" />;\n',
    );
  });
});
