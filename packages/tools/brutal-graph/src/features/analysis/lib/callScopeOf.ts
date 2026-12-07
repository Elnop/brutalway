import type { EcmaScriptModule, Program } from 'oxc-parser';
import { clientBindings } from '#src/features/analysis/lib/clientBindings.ts';
import { declaredNames } from '#src/features/analysis/lib/declaredNames.ts';
import { isNetworkDeclarator } from '#src/features/analysis/lib/isNetworkDeclarator.ts';
import type { CallScope } from '#src/features/analysis/types/ExternalsTypes.ts';

export function callScopeOf(program: Program, module: EcmaScriptModule): CallScope {
  const bindings = clientBindings(program, module);
  const declared = declaredNames(program, module, (node) => isNetworkDeclarator(node, bindings));
  const live = [...bindings].filter(([name]) => !declared.has(name));
  return { bindings: new Map(live), fetchShadowed: declared.has('fetch') };
}
