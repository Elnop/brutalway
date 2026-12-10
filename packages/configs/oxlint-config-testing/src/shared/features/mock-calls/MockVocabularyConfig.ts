import type { MockObject } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export const mockVocabularyConfig: {
  mock: Record<MockObject, Set<string>>;
  partial: Partial<Record<MockObject, Set<string>>>;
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
};
