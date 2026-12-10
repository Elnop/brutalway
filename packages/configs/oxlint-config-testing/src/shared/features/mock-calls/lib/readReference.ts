import type { ESTree } from '@oxlint/plugins';
import { isDirectCallee } from '#src/shared/features/mock-calls/lib/isDirectCallee.ts';
import { keyOf } from '#src/shared/features/mock-calls/lib/keyOf.ts';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { outerOf } from '#src/shared/features/mock-calls/lib/outerOf.ts';
import type {
  MockBindings,
  MockCallHandlers,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

function isHeldBinding(outer: ESTree.Node): boolean {
  const { parent } = outer;
  if (parent?.type === 'MemberExpression') return parent.object === outer;
  if (parent?.type === 'AssignmentExpression') {
    return (
      parent.right === outer &&
      (parent.left.type === 'Identifier' || parent.left.type === 'ObjectPattern')
    );
  }
  if (parent?.type === 'VariableDeclarator') {
    return parent.init === outer && parent.parent.parent?.type !== 'ExportNamedDeclaration';
  }
  return parent?.type === 'TSTypeQuery' || parent?.type === 'TSQualifiedName';
}

export function readReference(
  identifier: ESTree.IdentifierReference,
  bindings: MockBindings,
  handlers: MockCallHandlers,
): void {
  const reference = bindings.references.get(identifier.start);
  if (reference === undefined || reference.isWriteOnly()) return;
  const key = keyOf(identifier, bindings);
  const kind = mockObject(identifier, bindings);
  const isTracked = kind !== undefined && (kind !== 'namespace' || typeof key !== 'string');
  if (bindings.aliases.has(key) ? isDirectCallee(identifier) : !isTracked) return;
  if (!bindings.aliases.has(key) && isHeldBinding(outerOf(identifier))) return;
  handlers.onIndirectMock?.(identifier, identifier.name);
}
