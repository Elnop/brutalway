import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import messages from '#src/messages.json' with { type: 'json' };

const MESSAGE_KEY = /messages\.(?!json\b)(\w+)/gu;
const SOURCE_FOLDER = fileURLToPath(new URL('.', import.meta.resolve('#src/messages.json')));

function sourceFiles(): string[] {
  return readdirSync(SOURCE_FOLDER, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .map((file) => `${SOURCE_FOLDER}${file}`);
}

function usedKeys(): string[] {
  const code = sourceFiles()
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n');
  return [...new Set([...code.matchAll(MESSAGE_KEY)].map((match) => match[1] ?? ''))];
}

describe('messages', () => {
  it('every key of messages.json is used by the source', () => {
    assert.deepEqual(Object.keys(messages).toSorted(), usedKeys().toSorted());
  });

  it('every message is a sentence', () => {
    for (const [key, text] of Object.entries(messages)) {
      assert.match(text, /[.]$/u, key);
    }
  });
});
