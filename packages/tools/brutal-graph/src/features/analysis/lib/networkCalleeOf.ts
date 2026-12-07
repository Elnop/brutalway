import type { Node } from 'oxc-parser';
import { GLOBAL_FETCH_HOLDERS } from '#src/features/analysis/configs/ExternalsConfig.ts';
import type { CallScope, ClientBinding } from '#src/features/analysis/types/ExternalsTypes.ts';

type Callee = { base: string | null };

function boundCallee(binding: ClientBinding | undefined): Callee | null {
  return binding !== undefined && binding.client.callable.includes(binding.imported)
    ? { base: binding.base }
    : null;
}

function memberCallee(callee: Node, scope: CallScope): Callee | null {
  if (
    callee.type !== 'MemberExpression' ||
    callee.computed ||
    callee.object.type !== 'Identifier' ||
    callee.property.type !== 'Identifier'
  ) {
    return null;
  }
  const { name: holder } = callee.object;
  const { name: method } = callee.property;
  if (GLOBAL_FETCH_HOLDERS.includes(holder) && method === 'fetch') {
    return { base: null };
  }
  const binding = scope.bindings.get(holder);
  return binding?.client.methods.includes(method) ? { base: binding.base } : null;
}

export function networkCalleeOf(callee: Node, scope: CallScope): Callee | null {
  if (callee.type === 'Identifier') {
    if (callee.name === 'fetch') {
      return scope.fetchShadowed ? null : { base: null };
    }
    return boundCallee(scope.bindings.get(callee.name));
  }
  return memberCallee(callee, scope);
}
