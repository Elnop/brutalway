import type { ESTree } from '@oxlint/plugins';
import { keyOf } from '#src/shared/features/mock-calls/lib/keyOf.ts';
import { nestedKind } from '#src/shared/features/mock-calls/lib/nestedKind.ts';
import { patternEntries } from '#src/shared/features/mock-calls/lib/patternEntries.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type {
  MockBindings,
  PatternEntry,
  PatternKind,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

function learnEntry(
  { name, local, nested }: PatternEntry,
  kind: PatternKind,
  bindings: MockBindings,
): void {
  if (name === undefined) return;
  const key = local === undefined ? undefined : keyOf(local, bindings);
  if (kind !== 'test' && kind !== 'namespace') {
    if (key !== undefined && mockVocabularyConfig.mock[kind].has(name)) {
      bindings.aliases.set(key, { object: kind, method: name });
    }
    return;
  }
  const inner = nestedKind(kind, name);
  if (inner === undefined) return;
  if (key !== undefined) bindings.kinds.set(key, inner);
  if (nested !== undefined) learnPattern(nested, inner, bindings);
}

export function learnPattern(pattern: ESTree.Node, kind: PatternKind, bindings: MockBindings) {
  for (const entry of patternEntries(pattern)) learnEntry(entry, kind, bindings);
}
