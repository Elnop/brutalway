import type { ESTree, Scope } from '@oxlint/plugins';
import { importedKind } from '#src/shared/features/mock-calls/lib/importedKind.ts';
import { keyOf } from '#src/shared/features/mock-calls/lib/keyOf.ts';
import { isTestCallback } from '#src/shared/features/mock-calls/lib/isTestCallback.ts';
import { learnPattern } from '#src/shared/features/mock-calls/lib/learnPattern.ts';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { patternKind } from '#src/shared/features/mock-calls/lib/patternKind.ts';
import type {
  MockBindings,
  MockCollection,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

const PASSES = 4;

function learnTarget(target: ESTree.Node, source: ESTree.Node, bindings: MockBindings): void {
  const kind = mockObject(source, bindings);
  const key = target.type === 'Identifier' ? keyOf(target, bindings) : undefined;
  if (kind !== undefined && key !== undefined) bindings.kinds.set(key, kind);
  const patternOf = patternKind(source, bindings);
  if (patternOf !== undefined) learnPattern(target, patternOf, bindings);
}

function learnParameters(collection: MockCollection, bindings: MockBindings): void {
  for (const fn of collection.functions) {
    if (!isTestCallback(fn, bindings)) continue;
    for (const parameter of fn.params) {
      learnPattern(
        parameter.type === 'AssignmentPattern' ? parameter.left : parameter,
        'test',
        bindings,
      );
    }
  }
}

function learnImports(scopes: Scope[], bindings: MockBindings): void {
  for (const variable of scopes.flatMap((scope) => scope.variables)) {
    const kind = variable.defs.map(importedKind).find((candidate) => candidate !== undefined);
    if (kind !== undefined) bindings.kinds.set(variable, kind);
  }
}

export function learnBindings(
  scopes: Scope[],
  collection: MockCollection,
  bindings: MockBindings,
): void {
  learnImports(scopes, bindings);
  for (let pass = 0; pass < PASSES; pass += 1) {
    learnParameters(collection, bindings);
    for (const { id, init } of collection.declarators) {
      if (init !== null && init !== undefined) learnTarget(id, init, bindings);
    }
    for (const { left, right } of collection.assignments) learnTarget(left, right, bindings);
  }
}
