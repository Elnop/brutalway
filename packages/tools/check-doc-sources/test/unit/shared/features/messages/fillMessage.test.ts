import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import MESSAGES from '#messages' with { type: 'json' };
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

const SOURCE_ROOT = dirname(fileURLToPath(import.meta.resolve('#src/checkDocSources.ts')));

function keysOf(node: object, prefix = ''): string[] {
  return Object.entries(node).flatMap(([name, child]) =>
    typeof child === 'object' && child !== null
      ? keysOf(child, `${prefix}${name}.`)
      : [`${prefix}${name}`],
  );
}

function sourceText(): string {
  return readdirSync(SOURCE_ROOT, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /(?<!\.test)\.ts$/u.test(entry.name))
    .map((entry) => readFileSync(join(entry.parentPath, entry.name), 'utf8'))
    .join('\n');
}

describe('messages.json', () => {
  it('has every key the source asks for, and the source uses every key', () => {
    const source = sourceText();
    const asked = [...source.matchAll(/fillMessage\(\s*'([\w.]+)'/gu)].map(([, key]) => key);
    const keys = keysOf(MESSAGES);
    assert.deepEqual(
      asked.filter((key) => !keys.includes(key ?? '')),
      [],
    );
    assert.deepEqual(
      keys.filter((key) => !source.includes(`'${key}'`)),
      [],
    );
  });

  it('fills the placeholders', () => {
    const text = fillMessage('stale', { file: 'a.ts', doc: 'a.md', line: 3 });
    assert.ok(text.startsWith('a.ts changed, and a.md:3 cites it but did not change: check that'));
  });
});
