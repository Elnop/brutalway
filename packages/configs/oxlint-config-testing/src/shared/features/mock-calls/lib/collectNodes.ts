import type { Visitor } from '@oxlint/plugins';
import { collectDeclarations } from '#src/shared/features/mock-calls/lib/collectDeclarations.ts';
import { collectExpressions } from '#src/shared/features/mock-calls/lib/collectExpressions.ts';
import type { MockCollection } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function collectNodes(collection: MockCollection): Visitor {
  return { ...collectExpressions(collection), ...collectDeclarations(collection) };
}
