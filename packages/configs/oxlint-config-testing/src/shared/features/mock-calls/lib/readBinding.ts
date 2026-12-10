import type { ESTree } from '@oxlint/plugins';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import type { MockScope } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function readBinding(
  target: ESTree.Node,
  source: ESTree.Node | null | undefined,
  scope: MockScope,
): void {
  const object = source === null || source === undefined ? undefined : mockObject(source, scope);
  if (target.type === 'Identifier' && object !== undefined) scope.objects.set(target.name, object);
}
