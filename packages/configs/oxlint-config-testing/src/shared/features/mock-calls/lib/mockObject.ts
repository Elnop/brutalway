import type { ESTree } from '@oxlint/plugins';
import { memberName } from '#src/shared/features/mock-calls/lib/memberName.ts';
import { stripWrappers } from '#src/shared/features/mock-calls/lib/stripWrappers.ts';
import type { MockObject, MockScope } from '#src/shared/features/mock-calls/mockCallTypes.ts';

const GLOBAL_OBJECTS = new Set(['globalThis', 'global', 'window', 'self']);

function isMockObject(name: string): name is MockObject {
  return name === 'jest' || name === 'vi' || name === 'mock';
}

function isGlobalSource(owner: ESTree.Node, scope: MockScope): boolean {
  return (
    owner.type === 'Identifier' &&
    (GLOBAL_OBJECTS.has(owner.name) || scope.namespaces.has(owner.name))
  );
}

export function mockObject(node: ESTree.Node, scope: MockScope): MockObject | undefined {
  const target = stripWrappers(node);
  if (target.type === 'Identifier') return scope.objects.get(target.name);
  if (target.type !== 'MemberExpression') return undefined;
  const name = memberName(target);
  const owner = stripWrappers(target.object);
  if (name !== undefined && isMockObject(name) && isGlobalSource(owner, scope)) {
    return name;
  }
  if (name === 'mock' && mockObject(owner, scope) === undefined) return 'mock';
  return undefined;
}
