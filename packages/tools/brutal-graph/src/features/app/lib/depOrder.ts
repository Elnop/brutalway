import { EXTERNAL_KINDS } from '#src/features/app/configs/AppConfig.ts';
import type { DepNode } from '#src/features/app/AppTypes.ts';

const SCOPES = ['remote', 'same-origin', 'unknown'];

function rankOf(order: readonly string[], value: string | undefined): number {
  const rank = order.indexOf(value ?? '');
  return rank === -1 ? order.length : rank;
}

export function depOrder(left: DepNode, right: DepNode): number {
  return (
    rankOf(EXTERNAL_KINDS, left.external.kind) - rankOf(EXTERNAL_KINDS, right.external.kind) ||
    rankOf(SCOPES, left.external.scope) - rankOf(SCOPES, right.external.scope) ||
    left.external.name.localeCompare(right.external.name)
  );
}
