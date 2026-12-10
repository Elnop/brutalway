import type { Context, Visitor } from '@oxlint/plugins';
import { analyzeMocks } from '#src/shared/features/mock-calls/lib/analyzeMocks.ts';
import { collectNodes } from '#src/shared/features/mock-calls/lib/collectNodes.ts';
import type {
  MockCallHandlers,
  MockCollection,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function mockCalls(context: Context, handlers: MockCallHandlers): Visitor {
  const collection: MockCollection = {
    members: [],
    calls: [],
    imports: [],
    identifiers: new Map(),
    declarators: [],
    assignments: [],
    functions: [],
  };
  return {
    ...collectNodes(collection),
    'Program:exit'() {
      analyzeMocks(context, collection, handlers);
    },
  };
}
