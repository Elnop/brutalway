import type { ESTree } from '@oxlint/plugins';
import { keyOf } from '#src/shared/features/mock-calls/lib/keyOf.ts';
import { memberName } from '#src/shared/features/mock-calls/lib/memberName.ts';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { stripWrappers } from '#src/shared/features/mock-calls/lib/stripWrappers.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type {
  MockBindings,
  MockCallHandlers,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function readCall(
  call: ESTree.CallExpression,
  bindings: MockBindings,
  handlers: MockCallHandlers,
): void {
  const callee = stripWrappers(call.callee);
  if (callee.type === 'Identifier') {
    const alias = bindings.aliases.get(keyOf(callee, bindings));
    if (alias !== undefined) handlers.onMock?.({ call, ...alias });
    return;
  }
  if (callee.type !== 'MemberExpression') return;
  const object = mockObject(callee.object, bindings);
  const method = memberName(callee);
  if (object === undefined || object === 'namespace' || method === undefined) return;
  if (mockVocabularyConfig.mock[object].has(method)) handlers.onMock?.({ call, object, method });
}
