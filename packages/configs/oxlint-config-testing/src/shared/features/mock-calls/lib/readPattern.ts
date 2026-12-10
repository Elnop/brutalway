import type { ESTree } from '@oxlint/plugins';
import { patternKind } from '#src/shared/features/mock-calls/lib/patternKind.ts';
import { readEntries } from '#src/shared/features/mock-calls/lib/readEntries.ts';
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
  const kind = patternKind(source, bindings);
  if (kind !== undefined) readEntries(pattern, kind, handlers);
}
