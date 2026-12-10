import type { ESTree } from '@oxlint/plugins';
import { nestedKind } from '#src/shared/features/mock-calls/lib/nestedKind.ts';
import { patternEntries } from '#src/shared/features/mock-calls/lib/patternEntries.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type {
  MockCallHandlers,
  MockObject,
  PatternEntry,
  PatternKind,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

function readObjectEntry(
  { property, name, local }: PatternEntry,
  kind: MockObject,
  handlers: MockCallHandlers,
): void {
  if (name === undefined) return;
  if (mockVocabularyConfig.partial[kind]?.has(name)) {
    handlers.onPartial?.(property, name);
  } else if (mockVocabularyConfig.mock[kind].has(name) && local === undefined) {
    handlers.onIndirectMock?.(property, name);
  }
}

export function readEntries(pattern: ESTree.Node, kind: PatternKind, handlers: MockCallHandlers) {
  for (const entry of patternEntries(pattern)) {
    const { property, name, nested } = entry;
    if (name === undefined) {
      if (kind !== 'namespace' || property.type === 'Property') {
        handlers.onIndirectMock?.(property, '[computed]');
      }
    } else if (kind === 'test' || kind === 'namespace') {
      const inner = nestedKind(kind, name);
      if (inner !== undefined && nested !== undefined) readEntries(nested, inner, handlers);
    } else {
      readObjectEntry(entry, kind, handlers);
    }
  }
}
