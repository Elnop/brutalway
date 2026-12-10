import type { ESTree } from '@oxlint/plugins';
import { isDirectCallee } from '#src/shared/features/mock-calls/lib/isDirectCallee.ts';
import { memberName } from '#src/shared/features/mock-calls/lib/memberName.ts';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type {
  MockBindings,
  MockCallHandlers,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function readAccess(
  member: ESTree.MemberExpression,
  bindings: MockBindings,
  handlers: MockCallHandlers,
): void {
  const object = mockObject(member.object, bindings);
  if (object === undefined) return;
  const name = memberName(member);
  if (object === 'namespace') {
    if (name === undefined && member.computed) handlers.onIndirectMock?.(member, '[computed]');
    return;
  }
  if (name === undefined) {
    if (member.computed) handlers.onIndirectMock?.(member, '[computed]');
  } else if (mockVocabularyConfig.partial[object]?.has(name)) {
    handlers.onPartial?.(member, name);
  } else if (mockVocabularyConfig.mock[object].has(name) && !isDirectCallee(member)) {
    handlers.onIndirectMock?.(member, name);
  }
}
