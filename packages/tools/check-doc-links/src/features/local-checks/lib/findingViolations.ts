import type { LocalFinding } from '#src/features/local-checks/LocalChecksTypes.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

export function findingViolations(findings: readonly LocalFinding[]): Violation[] {
  const groups = Map.groupBy(findings, ({ rule, doc }) => JSON.stringify([rule, doc]));
  return [...groups.values()].map((group) => ({
    rule: group[0]?.rule ?? '',
    path: group[0]?.doc ?? '',
    count: group.length,
    message: group.map(({ message }) => message).join('\n'),
  }));
}
