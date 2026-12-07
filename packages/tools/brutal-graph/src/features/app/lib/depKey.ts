import type { ItemKey } from '#src/features/app/AppTypes.ts';

const PREFIX = 'x:';

export function depKeyOf(externalId: string): ItemKey {
  return `${PREFIX}${externalId}`;
}

export function externalIdOf(key: ItemKey | null): string | null {
  return key?.startsWith(PREFIX) === true ? key.slice(PREFIX.length) : null;
}
