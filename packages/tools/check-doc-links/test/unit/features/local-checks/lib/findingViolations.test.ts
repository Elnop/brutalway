import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { LocalFinding } from '#src/features/local-checks/LocalChecksTypes.ts';
import { findingViolations } from '#src/features/local-checks/lib/findingViolations.ts';

function finding(rule: LocalFinding['rule'], doc: string, line: number): LocalFinding {
  return { rule, doc, line, target: 'x', message: `${doc}:${line}` };
}

describe('findingViolations', () => {
  it('groups the findings by rule and document', () => {
    const violations = findingViolations([
      finding('broken-link', 'a.md', 1),
      finding('missing-path', 'b.md', 2),
      finding('broken-link', 'a.md', 3),
    ]);
    assert.deepEqual(violations, [
      { rule: 'broken-link', path: 'a.md', count: 2, message: 'a.md:1\na.md:3' },
      { rule: 'missing-path', path: 'b.md', count: 1, message: 'b.md:2' },
    ]);
  });
});
