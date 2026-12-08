import type { FindingKey } from '#src/features/app/AppTypes.ts';

const KEY_ACTIONS = new Map<string, FindingKey>([
  ['ArrowLeft', 'previous'],
  ['j', 'previous'],
  ['ArrowRight', 'next'],
  ['k', 'next'],
  ['Escape', 'clear'],
]);

export function findingKeyAction(key: string, typing: boolean): FindingKey | null {
  return typing ? null : (KEY_ACTIONS.get(key) ?? null);
}
