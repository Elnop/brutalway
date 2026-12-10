import type { MockObject } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function isMockObject(name: string): name is MockObject {
  return name === 'jest' || name === 'vi' || name === 'mock';
}
