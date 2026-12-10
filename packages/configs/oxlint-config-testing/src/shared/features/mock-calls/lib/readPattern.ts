import type { ESTree } from '@oxlint/plugins';
import { isMockObject } from '#src/shared/features/mock-calls/lib/isMockObject.ts';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { patternEntries } from '#src/shared/features/mock-calls/lib/patternEntries.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type {
  MockBindings,
  MockCallHandlers,
  MockKind,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

function readEntries(pattern: ESTree.Node, kind: MockKind, handlers: MockCallHandlers): void {
  for (const { property, name, local, nested } of patternEntries(pattern)) {
    if (name === undefined) {
      if (kind !== 'namespace' || property.type === 'Property') {
        handlers.onIndirectMock?.(property, '[computed]');
      }
    } else if (kind === 'namespace') {
      if (isMockObject(name) && nested !== undefined) readEntries(nested, name, handlers);
    } else if (mockVocabularyConfig.partial[kind]?.has(name)) {
      handlers.onPartial?.(property, name);
    } else if (mockVocabularyConfig.mock[kind].has(name) && local === undefined) {
      handlers.onIndirectMock?.(property, name);
    }
  }
}

export function readPattern(
  pattern: ESTree.Node,
  source: ESTree.Node,
  bindings: MockBindings,
  handlers: MockCallHandlers,
): void {
  const kind = mockObject(source, bindings);
  if (kind !== undefined) readEntries(pattern, kind, handlers);
}
