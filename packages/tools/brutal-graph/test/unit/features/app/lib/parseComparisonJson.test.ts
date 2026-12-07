import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseComparisonJson } from '#src/features/app/lib/parseComparisonJson.ts';
import { comparisonOf } from '#test/support/lib/comparisonOf.ts';

const BASE = { paths: ['a.ts', 'b.ts'], edges: [['a.ts', 'b.ts']] as Array<[string, string]> };
const HEAD = { paths: ['a.ts', 'b.ts'], edges: [['b.ts', 'a.ts']] as Array<[string, string]> };

describe('parseComparisonJson', () => {
  it('reads a comparison back from its JSON', () => {
    const comparison = comparisonOf(BASE, HEAD);
    const parsed = parseComparisonJson(JSON.stringify(comparison));
    assert.ok(!('error' in parsed));
    assert.deepEqual(parsed.diff, comparison.diff);
    assert.deepEqual(
      parsed.head.files.map((file) => file.path),
      ['a.ts', 'b.ts'],
    );
    assert.equal(parsed.truncated, undefined);
  });

  it('keeps the truncated flag', () => {
    const parsed = parseComparisonJson(
      JSON.stringify(comparisonOf(BASE, HEAD, { truncated: true })),
    );
    assert.ok(!('error' in parsed));
    assert.equal(parsed.truncated, true);
  });

  it('returns the message of an error document', () => {
    assert.deepEqual(parseComparisonJson('{"error":"unknown ref"}'), { error: 'unknown ref' });
  });

  it('rejects text that is not a comparison', () => {
    assert.deepEqual(parseComparisonJson('nope'), { error: 'Réponse de comparaison invalide.' });
    assert.deepEqual(parseComparisonJson('{"diff":1}'), {
      error: 'Réponse de comparaison invalide.',
    });
  });
});
