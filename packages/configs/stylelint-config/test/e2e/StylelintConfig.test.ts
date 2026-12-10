import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import texts from '#src/messages.json' with { type: 'json' };
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

const FIXTURES = fileURLToPath(new URL('../../fixtures', import.meta.url));
const STYLELINT_BIN = join(
  createRequire(import.meta.url).resolve('stylelint/package.json'),
  '..',
  'bin',
  'stylelint.mjs',
);

type Warning = { line: number; rule: string; text: string };
type FileResult = { source: string; warnings: Warning[] };

function lintFixtures(): string[] {
  const run = spawnSync(process.execPath, [STYLELINT_BIN, 'src/**/*.css', '--formatter', 'json'], {
    cwd: FIXTURES,
    encoding: 'utf8',
  });
  const results: FileResult[] = JSON.parse(run.stderr.trim() === '' ? run.stdout : run.stderr);
  return results
    .flatMap(({ source, warnings }) =>
      warnings.map(({ line, text }) => `${source.slice(FIXTURES.length + 1)}:${line} ${text}`),
    )
    .toSorted((left, right) => left.localeCompare(right, 'en', { numeric: true }));
}

const CAMEL_CASE =
  'Write the classes of a CSS Module in camelCase, so the component reads them as styles.name';
const GLOBALS = 'src/app/globals.css';
const CARD = 'src/cards/Card.module.css';

function notToken(location: string, literal: string, closest: string[]): string {
  const suggestions = closest.map((name) => `var(--${name})`).join(', ');
  const text = fillMessage(texts.notToken, {
    literal,
    stylesheet: GLOBALS,
    closest: suggestions,
  });
  return `${location} ${text} (brutalway/color-tokens)`;
}

function report(location: string, text: string, rule: string): string {
  return `${location} ${text} (${rule})`;
}

function unused(location: string, className: string): string {
  const values = { className, component: 'Card.tsx', binding: 'styles' };
  return report(location, fillMessage(texts.unused, values), 'brutalway/no-unused-class');
}

describe('stylelintConfig', () => {
  it('keeps colors on tokens and CSS Modules on their component', () => {
    const notImported = { component: 'Badge.tsx', stylesheet: 'Badge.module.css' };
    assert.deepEqual(lintFixtures(), [
      report(
        'src/cards/Badge.module.css:1',
        fillMessage(texts.notImported, notImported),
        'brutalway/no-unused-class',
      ),
      notToken(`${CARD}:4`, '#fffdf4', ['paper', 'yellow', 'blue']),
      notToken(`${CARD}:9`, 'black', ['ink', 'paper', 'yellow']),
      unused(`${CARD}:12`, 'unused'),
      notToken(`${CARD}:13`, 'rgb(0 0 255)', ['blue', 'ink', 'paper']),
      unused(`${CARD}:16`, 'kebab-name'),
      report(`${CARD}:16`, CAMEL_CASE, 'selector-class-pattern'),
      report(
        'src/cards/Lone.module.css:1',
        fillMessage(texts.alone, { name: 'Lone' }),
        'brutalway/module-next-to-component',
      ),
      notToken('src/cards/plain.css:2', 'tomato', ['ink', 'paper', 'yellow']),
    ]);
  });
});
