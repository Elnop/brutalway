import type { Context } from '@oxlint/plugins';
import { learnBindings } from '#src/shared/features/mock-calls/lib/learnBindings.ts';
import { loadsRunner } from '#src/shared/features/mock-calls/lib/loadsRunner.ts';
import { readAccess } from '#src/shared/features/mock-calls/lib/readAccess.ts';
import { declarationMap } from '#src/shared/features/mock-calls/lib/declarationMap.ts';
import { readCall } from '#src/shared/features/mock-calls/lib/readCall.ts';
import { readContextMock } from '#src/shared/features/mock-calls/lib/readContextMock.ts';
import { isTestCallback } from '#src/shared/features/mock-calls/lib/isTestCallback.ts';
import { readParameters } from '#src/shared/features/mock-calls/lib/readParameters.ts';
import { readPattern } from '#src/shared/features/mock-calls/lib/readPattern.ts';
import { readReference } from '#src/shared/features/mock-calls/lib/readReference.ts';
import { referenceMap } from '#src/shared/features/mock-calls/lib/referenceMap.ts';
import type {
  MockBindings,
  MockCallHandlers,
  MockCollection,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

function readLoads(collection: MockCollection, handlers: MockCallHandlers): void {
  for (const node of [...collection.imports, ...collection.calls]) {
    if (loadsRunner(node)) handlers.onRunnerReach?.(node);
  }
}

function readUsages(
  collection: MockCollection,
  bindings: MockBindings,
  handlers: MockCallHandlers,
): void {
  for (const member of collection.members) {
    readAccess(member, bindings, handlers);
    readContextMock(member, bindings, handlers);
  }
  for (const call of collection.calls) readCall(call, bindings, handlers);
  for (const identifier of collection.identifiers.values()) {
    readReference(identifier, bindings, handlers);
  }
}

function readPatterns(
  collection: MockCollection,
  bindings: MockBindings,
  handlers: MockCallHandlers,
): void {
  for (const fn of collection.functions) {
    if (isTestCallback(fn, bindings)) readParameters(fn, handlers);
  }
  for (const { id, init } of collection.declarators) {
    if (init !== null && init !== undefined) readPattern(id, init, bindings, handlers);
  }
  for (const { left, right } of collection.assignments) {
    readPattern(left, right, bindings, handlers);
  }
}

export function analyzeMocks(
  context: Context,
  collection: MockCollection,
  handlers: MockCallHandlers,
): void {
  const { scopeManager } = context.sourceCode;
  const bindings: MockBindings = {
    kinds: new Map(),
    aliases: new Map(),
    references: referenceMap(scopeManager),
    declarations: declarationMap(scopeManager),
  };
  learnBindings(scopeManager.scopes, collection, bindings);
  readLoads(collection, handlers);
  readUsages(collection, bindings, handlers);
  readPatterns(collection, bindings, handlers);
}
