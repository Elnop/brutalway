import type { ESTree, Scope } from '@oxlint/plugins';
import { importedKind } from '#src/shared/features/mock-calls/lib/importedKind.ts';
import { isMockObject } from '#src/shared/features/mock-calls/lib/isMockObject.ts';
import { keyOf } from '#src/shared/features/mock-calls/lib/keyOf.ts';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { patternEntries } from '#src/shared/features/mock-calls/lib/patternEntries.ts';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type {
  MockBindings,
  MockCollection,
  MockKind,
  PatternEntry,
} from '#src/shared/features/mock-calls/mockCallTypes.ts';

const PASSES = 4;

function learnEntry(
  { name, local, nested }: PatternEntry,
  kind: MockKind,
  bindings: MockBindings,
): void {
  const key = local === undefined ? undefined : keyOf(local, bindings);
  if (name === undefined) return;
  if (kind !== 'namespace') {
    if (key !== undefined && mockVocabularyConfig.mock[kind].has(name)) {
      bindings.aliases.set(key, { object: kind, method: name });
    }
    return;
  }
  if (!isMockObject(name)) return;
  if (key !== undefined) bindings.kinds.set(key, name);
  if (nested !== undefined) learnPattern(nested, name, bindings);
}

function learnPattern(pattern: ESTree.Node, kind: MockKind, bindings: MockBindings): void {
  for (const entry of patternEntries(pattern)) learnEntry(entry, kind, bindings);
}

function learnTarget(target: ESTree.Node, source: ESTree.Node, bindings: MockBindings): void {
  const kind = mockObject(source, bindings);
  if (kind === undefined) return;
  const key = target.type === 'Identifier' ? keyOf(target, bindings) : undefined;
  if (key !== undefined) bindings.kinds.set(key, kind);
  learnPattern(target, kind, bindings);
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
    for (const { id, init } of collection.declarators) {
      if (init !== null && init !== undefined) learnTarget(id, init, bindings);
    }
    for (const { left, right } of collection.assignments) learnTarget(left, right, bindings);
  }
}
