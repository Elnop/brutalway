import type { MockObject } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export const mockVocabularyConfig: {
  mock: Record<MockObject, Set<string>>;
  partial: Partial<Record<MockObject, Set<string>>>;
  objectNames: Set<string>;
  globalObjects: Set<string>;
  runnerModules: Set<string>;
} = {
  mock: {
    jest: new Set(['mock', 'doMock', 'setMock', 'unstable_mockModule']),
    vi: new Set(['mock', 'doMock']),
    mock: new Set(['module']),
  },
  partial: {
    jest: new Set(['requireActual', 'requireMock', 'createMockFromModule']),
    vi: new Set(['importActual', 'importMock']),
  },
  objectNames: new Set(['jest', 'vi', 'mock']),
  globalObjects: new Set(['globalThis', 'global', 'window', 'self']),
  runnerModules: new Set(['vitest', '@jest/globals', 'node:test']),
};
