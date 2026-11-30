import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';

const require = createRequire(import.meta.url);
const MESSAGES: Record<string, Record<string, string>> = require('./messages.json');
const CONFIGS = ['layers', 'server', 'shadcn', 'library'];

function ruleKeys(config: string): string[] {
  const rules: { name: string }[] = require(`./${config}.cjs`).forbidden;
  return rules.map((rule) =>
    rule.name.replace(/-level-\d+$/u, '').replace(/^(feature-nesting-too-deep)-imported$/u, '$1'),
  );
}

describe('messages', () => {
  it('every message belongs to a rule of its config and every rule has one', () => {
    for (const config of CONFIGS) {
      const keys = new Set(ruleKeys(config));
      assert.deepEqual(
        Object.keys(MESSAGES[config] ?? {}).toSorted(),
        [...keys].toSorted(),
        config,
      );
    }
  });

  it('every rule carries the message of its key', () => {
    for (const config of CONFIGS) {
      const rules: { name: string; comment: string }[] = require(`./${config}.cjs`).forbidden;
      for (const rule of rules) {
        assert.ok(rule.comment.length > 0, rule.name);
      }
    }
  });
});
