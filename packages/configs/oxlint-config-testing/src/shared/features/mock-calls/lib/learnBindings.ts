import type { ESTree, Scope } from '@oxlint/plugins';
import { importedKind } from '#src/shared/features/mock-calls/lib/importedKind.ts';
import { keyOf } from '#src/shared/features/mock-calls/lib/keyOf.ts';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { patternEntries } from '#src/shared/features/mock-calls/lib/patternEntries.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type {
  MockBindings,
  MockCollection,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

const PASSES = 4;

function learnPattern(pattern: ESTree.Node, source: ESTree.Node, bindings: MockBindings): void {
  const object = mockObject(source, bindings);
  if (object === undefined) return;
  for (const { name, local } of patternEntries(pattern)) {
    const key = local === undefined ? undefined : keyOf(local, bindings);
    if (name === undefined || key === undefined) continue;
    if (object === 'namespace') {
      if (name === 'jest' || name === 'vi' || name === 'mock') bindings.kinds.set(key, name);
    } else if (mockVocabularyConfig.mock[object].has(name)) {
      bindings.aliases.set(key, { object, method: name });
    }
  }
}

function learnImports(scopes: Scope[], bindings: MockBindings): void {
  for (const variable of scopes.flatMap((scope) => scope.variables)) {
    const kind = variable.defs.map(importedKind).find((candidate) => candidate !== undefined);
    if (kind !== undefined) bindings.kinds.set(variable, kind);
  }
}

function learnDeclarators(collection: MockCollection, bindings: MockBindings): void {
  for (const { id, init } of collection.declarators) {
    if (init === null || init === undefined) continue;
    const kind = mockObject(init, bindings);
    const key = id.type === 'Identifier' ? keyOf(id, bindings) : undefined;
    if (kind !== undefined && key !== undefined) bindings.kinds.set(key, kind);
    learnPattern(id, init, bindings);
  }
}

function learnAssignments(collection: MockCollection, bindings: MockBindings): void {
  for (const { left, right } of collection.assignments) {
    const kind = mockObject(right, bindings);
    const key = left.type === 'Identifier' ? keyOf(left, bindings) : undefined;
    if (kind !== undefined && key !== undefined) bindings.kinds.set(key, kind);
    learnPattern(left, right, bindings);
  }
}

export function learnBindings(
  scopes: Scope[],
  collection: MockCollection,
  bindings: MockBindings,
): void {
  learnImports(scopes, bindings);
  for (let pass = 0; pass < PASSES; pass += 1) {
    learnDeclarators(collection, bindings);
    learnAssignments(collection, bindings);
  }
}
