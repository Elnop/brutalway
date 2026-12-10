import type { ESTree } from '@oxlint/plugins';
import { memberName } from '#src/shared/features/mock-calls/lib/memberName.ts';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import type {
  MockAlias,
  MockCallHandlers,
  MockObject,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';
import { propertyKeyName } from '#src/shared/features/mock-calls/lib/propertyKeyName.ts';

const MOCK_METHODS: Record<MockObject, Set<string>> = {
  jest: new Set(['mock', 'doMock', 'setMock', 'unstable_mockModule']),
  vi: new Set(['mock', 'doMock']),
  mock: new Set(['module']),
};

const PARTIAL_METHODS: Partial<Record<MockObject, Set<string>>> = {
  jest: new Set(['requireActual', 'requireMock', 'createMockFromModule']),
  vi: new Set(['importActual', 'importMock']),
};

function readDestructuring(
  declarator: ESTree.VariableDeclarator,
  aliases: Map<string, MockAlias>,
  handlers: MockCallHandlers,
): void {
  if (declarator.id.type !== 'ObjectPattern' || declarator.init?.type !== 'Identifier') return;
  const object = mockObject(declarator.init);
  if (object === undefined) return;
  for (const property of declarator.id.properties) {
    if (property.type !== 'Property') continue;
    const name = propertyKeyName(property);
    if (name === undefined) continue;
    if (PARTIAL_METHODS[object]?.has(name)) handlers.onPartial?.(property, name);
    if (MOCK_METHODS[object].has(name) && property.value.type === 'Identifier') {
      aliases.set(property.value.name, { object, method: name });
    }
  }
}

function readPartialAccess(member: ESTree.MemberExpression, handlers: MockCallHandlers): void {
  const object = mockObject(member.object);
  const name = memberName(member);
  if (object === undefined || name === undefined) return;
  if (PARTIAL_METHODS[object]?.has(name)) handlers.onPartial?.(member, name);
}

function readCall(
  call: ESTree.CallExpression,
  aliases: Map<string, MockAlias>,
  handlers: MockCallHandlers,
): void {
  const { callee } = call;
  if (callee.type === 'Identifier') {
    const alias = aliases.get(callee.name);
    if (alias !== undefined) handlers.onMock?.({ call, ...alias });
    return;
  }
  if (callee.type !== 'MemberExpression') return;
  const object = mockObject(callee.object);
  const method = memberName(callee);
  if (object === undefined || method === undefined || !MOCK_METHODS[object].has(method)) return;
  handlers.onMock?.({ call, object, method });
}

export function mockCalls(handlers: MockCallHandlers) {
  const aliases = new Map<string, MockAlias>();
  return {
    VariableDeclarator(declarator: ESTree.VariableDeclarator) {
      readDestructuring(declarator, aliases, handlers);
    },
    MemberExpression(member: ESTree.MemberExpression) {
      readPartialAccess(member, handlers);
    },
    CallExpression(call: ESTree.CallExpression) {
      readCall(call, aliases, handlers);
    },
  };
}
