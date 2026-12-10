import { isMockObject } from '#src/shared/features/mock-calls/lib/isMockObject.ts';
import type { MockObject, PatternKind } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function nestedKind(kind: PatternKind, name: string): MockObject | undefined {
  if (kind === 'test') return name === 'mock' ? 'mock' : undefined;
  return kind === 'namespace' && isMockObject(name) ? name : undefined;
}
