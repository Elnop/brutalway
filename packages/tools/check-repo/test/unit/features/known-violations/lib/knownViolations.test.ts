import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  shrinkKnownViolations,
  unknownViolations,
  writeKnownViolations,
} from '#src/features/known-violations/lib/knownViolations.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

function violation(count: number): Violation {
  return { rule: 'exact-version', path: 'package.json', count, message: `${count} broken` };
}

function fileIn(): string {
  return join(mkdtempSync(join(tmpdir(), 'known-violations-')), 'known.json');
}

describe('known violations', () => {
  it('writes the current violations and then reports none of them', () => {
    const file = fileIn();
    writeKnownViolations([violation(2)], file);
    assert.equal(
      readFileSync(file, 'utf8'),
      '[\n  {\n    "rule": "exact-version",\n    "path": "package.json",\n    "count": 2\n  }\n]\n',
    );
    assert.deepEqual(unknownViolations([violation(2)], file), []);
    assert.deepEqual(unknownViolations([violation(3)], file), ['3 broken']);
  });

  it('lowers a count that went down and drops an entry that stopped happening', () => {
    const file = fileIn();
    writeKnownViolations([violation(2)], file);
    shrinkKnownViolations([violation(1)], file);
    assert.match(readFileSync(file, 'utf8'), /"count": 1/u);
    shrinkKnownViolations([], file);
    assert.equal(readFileSync(file, 'utf8'), '[]\n');
  });

  it('rejects a file that is not a list of entries', () => {
    const file = fileIn();
    writeFileSync(file, '{}');
    assert.throws(() => unknownViolations([], file), /holds a JSON array/u);
  });
});
