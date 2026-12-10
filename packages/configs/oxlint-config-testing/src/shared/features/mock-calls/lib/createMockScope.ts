import type { MockObject, MockScope } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function createMockScope(): MockScope {
  return {
    objects: new Map<string, MockObject>([
      ['jest', 'jest'],
      ['vi', 'vi'],
      ['mock', 'mock'],
    ]),
    namespaces: new Set(),
    aliases: new Map(),
  };
}
