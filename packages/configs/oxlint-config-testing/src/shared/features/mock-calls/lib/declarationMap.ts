import type { ScopeManager, Variable } from '@oxlint/plugins';

export function declarationMap(scopeManager: ScopeManager): Map<number, Variable> {
  const declarations = new Map<number, Variable>();
  for (const variable of scopeManager.scopes.flatMap((scope) => scope.variables)) {
    for (const identifier of variable.identifiers) declarations.set(identifier.start, variable);
  }
  return declarations;
}
