import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import messages from '#messages.json' with { type: 'json' };
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

const SOURCE_FOLDER = dirname(fileURLToPath(import.meta.resolve('#src/checkTree.ts')));
const ASKED_KEY = /fillMessage\(\s*'([^']+)'/gu;

function keysOf(node: unknown, prefix = ''): string[] {
  if (typeof node !== 'object' || node === null) return [prefix];
  return Object.entries(node).flatMap(([name, child]) =>
    keysOf(child, prefix === '' ? name : `${prefix}.${name}`),
  );
}

function askedKeys(): Set<string> {
  const files = readdirSync(SOURCE_FOLDER, { recursive: true, encoding: 'utf8' });
  const sources = files.filter((file) => file.endsWith('.ts') && !file.endsWith('fillMessage.ts'));
  return new Set(
    sources.flatMap((file) =>
      [...readFileSync(join(SOURCE_FOLDER, file), 'utf8').matchAll(ASKED_KEY)].map(
        (match) => match[1] ?? '',
      ),
    ),
  );
}

describe('fillMessage', () => {
  it('fills each {name} placeholder with its value', () => {
    const filled = fillMessage('sharedConsumers.slotOnly', { path: 'a.ts', slot: 'src/b' });
    assert.match(filled, /^a\.ts is only used by src\/b: move it into src\/b, /u);
  });

  it('turns a number into its text and keeps a placeholder with no value', () => {
    assert.match(
      fillMessage('layout.looseKindFiles', { count: 2 }),
      /^\{name\} holds 2 \{folder\} files /u,
    );
  });

  it('refuses a key that messages.json lacks', () => {
    assert.throws(() => fillMessage('layout.missing'), /no message "layout\.missing"/u);
  });

  it('has a key in messages.json for each key the source asks for, and none unused', () => {
    assert.deepEqual([...askedKeys()].toSorted(), keysOf(messages).toSorted());
  });
});
