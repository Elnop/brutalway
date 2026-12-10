import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

function atForkPoint(before: ReadonlyMap<string, number>, key: string): number | undefined {
  const count = before.get(key);
  return count === 0 ? undefined : count;
}

export function growth(
  before: ReadonlyMap<string, number>,
  after: ReadonlyMap<string, number>,
  newRules: Readonly<Record<string, number>>,
  baseLabel: string,
): string[] {
  return [...after]
    .filter(([key, count]) => count > (atForkPoint(before, key) ?? newRules[key] ?? 0))
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => {
      const known = atForkPoint(before, key);
      if (known === undefined) {
        return fillMessage('growth.newRule', { key, count, allowed: newRules[key] ?? 0 });
      }
      return fillMessage('growth.known', { key, count, known, baseLabel });
    });
}
