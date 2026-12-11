import { definePlugin } from '@oxlint/plugins';
import { doubleTypesItsSource } from '#src/features/double-types-its-source/lib/doubleTypesItsSource.ts';
import { mockedSourceUsesDouble } from '#src/features/mocked-source-uses-double/lib/mockedSourceUsesDouble.ts';
import { noPartialMock } from '#src/features/no-partial-mock/lib/noPartialMock.ts';

export default definePlugin({
  meta: { name: 'testing' },
  rules: {
    'mocked-source-uses-double': mockedSourceUsesDouble,
    'no-partial-mock': noPartialMock,
    'double-types-its-source': doubleTypesItsSource,
  },
});
