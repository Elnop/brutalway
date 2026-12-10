import type { Reference, ScopeManager } from '@oxlint/plugins';

export function referenceMap(scopeManager: ScopeManager): Map<number, Reference> {
  const references = new Map<number, Reference>();
  for (const scope of scopeManager.scopes) {
    for (const reference of scope.references) references.set(reference.identifier.start, reference);
  }
  return references;
}
