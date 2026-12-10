import type { ESTree } from '@oxlint/plugins';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { patternEntries } from '#src/shared/features/mock-calls/lib/patternEntries.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type {
  MockBindings,
  MockCallHandlers,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function readPattern(
  pattern: ESTree.Node,
  source: ESTree.Node,
  bindings: MockBindings,
  handlers: MockCallHandlers,
): void {
  const object = mockObject(source, bindings);
  if (object === undefined || object === 'namespace') return;
  for (const { property, name, local } of patternEntries(pattern)) {
    if (name === undefined) {
      handlers.onIndirectMock?.(property, '[computed]');
    } else if (mockVocabularyConfig.partial[object]?.has(name)) {
      handlers.onPartial?.(property, name);
    } else if (mockVocabularyConfig.mock[object].has(name) && local === undefined) {
      handlers.onIndirectMock?.(property, name);
    }
  }
}
