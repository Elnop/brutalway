import type { ESTree } from '@oxlint/plugins';
import { createMockScope } from '#src/shared/features/mock-calls/lib/createMockScope.ts';
import { isBindingOrKey } from '#src/shared/features/mock-calls/lib/isBindingOrKey.ts';
import { isDirectCallee } from '#src/shared/features/mock-calls/lib/isDirectCallee.ts';
import { memberName } from '#src/shared/features/mock-calls/lib/memberName.ts';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { readBinding } from '#src/shared/features/mock-calls/lib/readBinding.ts';
import { readImport } from '#src/shared/features/mock-calls/lib/readImport.ts';
import { readPattern } from '#src/shared/features/mock-calls/lib/readPattern.ts';
import { stripWrappers } from '#src/shared/features/mock-calls/lib/stripWrappers.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type { MockCallHandlers, MockScope } from '#src/shared/features/mock-calls/mockCallTypes.ts';

function readAccess(member: ESTree.MemberExpression, scope: MockScope, handlers: MockCallHandlers) {
  const object = mockObject(member.object, scope);
  if (object === undefined) return;
  const name = memberName(member);
  if (name === undefined) {
    if (member.computed && object !== 'mock') handlers.onIndirectMock?.(member, '[computed]');
  } else if (mockVocabularyConfig.partial[object]?.has(name)) {
    handlers.onPartial?.(member, name);
  } else if (mockVocabularyConfig.mock[object].has(name) && !isDirectCallee(member)) {
    handlers.onIndirectMock?.(member, name);
  }
}

function readCall(call: ESTree.CallExpression, scope: MockScope, handlers: MockCallHandlers) {
  const callee = stripWrappers(call.callee);
  if (callee.type === 'Identifier') {
    const alias = scope.aliases.get(callee.name);
    if (alias !== undefined) handlers.onMock?.({ call, ...alias });
    return;
  }
  if (callee.type !== 'MemberExpression') return;
  const object = mockObject(callee.object, scope);
  const method = memberName(callee);
  if (object === undefined || method === undefined) return;
  if (mockVocabularyConfig.mock[object].has(method)) handlers.onMock?.({ call, object, method });
}

function readAlias(
  identifier: ESTree.IdentifierReference,
  scope: MockScope,
  handlers: MockCallHandlers,
) {
  if (!scope.aliases.has(identifier.name)) return;
  if (isBindingOrKey(identifier) || isDirectCallee(identifier)) return;
  handlers.onIndirectMock?.(identifier, identifier.name);
}

export function mockCalls(handlers: MockCallHandlers) {
  const scope = createMockScope();
  return {
    ImportDeclaration(declaration: ESTree.ImportDeclaration) {
      readImport(declaration, scope);
    },
    VariableDeclarator(declarator: ESTree.VariableDeclarator) {
      readBinding(declarator.id, declarator.init, scope);
      if (declarator.init) readPattern(declarator.id, declarator.init, scope, handlers);
    },
    AssignmentExpression(assignment: ESTree.AssignmentExpression) {
      readBinding(assignment.left, assignment.right, scope);
      readPattern(assignment.left, assignment.right, scope, handlers);
    },
    MemberExpression(member: ESTree.MemberExpression) {
      readAccess(member, scope, handlers);
    },
    CallExpression(call: ESTree.CallExpression) {
      readCall(call, scope, handlers);
    },
    Identifier(identifier: ESTree.IdentifierReference) {
      readAlias(identifier, scope, handlers);
    },
  };
}
