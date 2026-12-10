import type { ESTree } from '@oxlint/plugins';
import { keyOf } from '#src/shared/features/mock-calls/lib/keyOf.ts';
import { loadsRunner } from '#src/shared/features/mock-calls/lib/loadsRunner.ts';
import { memberName } from '#src/shared/features/mock-calls/lib/memberName.ts';
import { stripWrappers } from '#src/shared/features/mock-calls/lib/stripWrappers.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type { MockBindings, MockKind } from '#src/shared/features/mock-calls/mockCallTypes.ts';

const { globalObjects, objectNames } = mockVocabularyConfig;

function isMockObject(name: string): name is 'jest' | 'vi' | 'mock' {
  return name === 'jest' || name === 'vi' || name === 'mock';
}

function kindOfIdentifier(identifier: ESTree.Node, bindings: MockBindings): MockKind | undefined {
  const key = keyOf(identifier, bindings);
  if (typeof key !== 'string') return key === undefined ? undefined : bindings.kinds.get(key);
  const name = key.slice('global:'.length);
  if (globalObjects.has(name)) return 'namespace';
  return objectNames.has(name) && isMockObject(name) ? name : undefined;
}

export function mockObject(node: ESTree.Node, bindings: MockBindings): MockKind | undefined {
  const target = stripWrappers(node);
  if (target.type === 'Identifier') return kindOfIdentifier(target, bindings);
  if (loadsRunner(target)) return 'namespace';
  if (target.type !== 'MemberExpression') return undefined;
  const name = memberName(target);
  const owner = mockObject(target.object, bindings);
  if (name !== undefined && isMockObject(name) && owner === 'namespace') return name;
  if (name === 'mock' && owner !== 'jest' && owner !== 'vi') return 'mock';
  return undefined;
}
