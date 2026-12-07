import type { Node } from 'oxc-parser';
import { GLOBAL_FETCH_HOLDERS } from '#src/features/analysis/configs/ExternalsConfig.ts';
import type {
  BaseUrl,
  CallScope,
  ClientBinding,
} from '#src/features/analysis/types/ExternalsTypes.ts';

const NO_BASE: BaseUrl = { base: null, unresolvedBase: false };

function boundCallee(binding: ClientBinding | undefined): BaseUrl | null {
  return binding !== undefined && binding.client.callable.includes(binding.imported)
    ? { base: binding.base, unresolvedBase: binding.unresolvedBase }
    : null;
}

function memberCallee(callee: Node, scope: CallScope): BaseUrl | null {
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
    return NO_BASE;
  }
  const binding = scope.bindings.get(holder);
  return binding?.client.methods.includes(method)
    ? { base: binding.base, unresolvedBase: binding.unresolvedBase }
    : null;
}

export function networkCalleeOf(callee: Node, scope: CallScope): BaseUrl | null {
  if (callee.type === 'Identifier') {
    if (callee.name === 'fetch') {
      return scope.fetchShadowed ? null : NO_BASE;
    }
    return boundCallee(scope.bindings.get(callee.name));
  }
  return memberCallee(callee, scope);
}
