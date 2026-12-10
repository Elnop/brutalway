import type { ESTree } from '@oxlint/plugins';
import { isHeldBinding } from '#src/shared/features/mock-calls/lib/isHeldBinding.ts';
import { isNodeTestContext } from '#src/shared/features/mock-calls/lib/isNodeTestContext.ts';
import { memberName } from '#src/shared/features/mock-calls/lib/memberName.ts';
import { outerOf } from '#src/shared/features/mock-calls/lib/outerOf.ts';
import type {
  MockBindings,
  MockCallHandlers,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function readContextMock(
  member: ESTree.MemberExpression,
  bindings: MockBindings,
  handlers: MockCallHandlers,
): void {
  if (memberName(member) !== 'mock' || !isNodeTestContext(member.object, bindings)) return;
  if (!isHeldBinding(outerOf(member))) handlers.onIndirectMock?.(member, 'mock');
}
