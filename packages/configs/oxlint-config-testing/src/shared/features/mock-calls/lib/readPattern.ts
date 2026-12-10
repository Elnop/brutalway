import type { ESTree } from '@oxlint/plugins';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { propertyKeyName } from '#src/shared/features/mock-calls/lib/propertyKeyName.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type {
  MockCallHandlers,
  MockObject,
  MockScope,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

function localName(value: ESTree.Node): string | undefined {
  if (value.type === 'Identifier') {
    return value.name;
  }
  if (value.type === 'AssignmentPattern' && value.left.type === 'Identifier') {
    return value.left.name;
  }
  return undefined;
}

function readProperty(
  property: ESTree.BindingProperty | ESTree.AssignmentTargetProperty,
  object: MockObject,
  scope: MockScope,
  handlers: MockCallHandlers,
): void {
  const name = propertyKeyName(property);
  if (name === undefined) {
    if (object !== 'mock') handlers.onIndirectMock?.(property, '[computed]');
    return;
  }
  if (mockVocabularyConfig.partial[object]?.has(name)) handlers.onPartial?.(property, name);
  if (!mockVocabularyConfig.mock[object].has(name)) return;
  const local = localName(property.value);
  if (local === undefined) handlers.onIndirectMock?.(property, name);
  else scope.aliases.set(local, { object, method: name });
}

export function readPattern(
  pattern: ESTree.Node,
  source: ESTree.Node,
  scope: MockScope,
  handlers: MockCallHandlers,
): void {
  const object = mockObject(source, scope);
  if (pattern.type !== 'ObjectPattern' || object === undefined) return;
  for (const property of pattern.properties) {
    if (property.type === 'Property') readProperty(property, object, scope, handlers);
  }
}
