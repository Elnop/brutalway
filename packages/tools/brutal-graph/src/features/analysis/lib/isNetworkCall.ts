import type { Node } from 'oxc-parser';
import { GLOBAL_FETCH_HOLDERS } from '#src/features/analysis/configs/ExternalsConfig.ts';
import type { ClientBinding } from '#src/features/analysis/types/ExternalsTypes.ts';

function isBoundCall(binding: ClientBinding | undefined): boolean {
  return binding !== undefined && binding.client.callable.includes(binding.imported);
}

function isMemberCall(callee: Node, bindings: Map<string, ClientBinding>): boolean {
  if (
    callee.type !== 'MemberExpression' ||
    callee.computed ||
    callee.object.type !== 'Identifier' ||
    callee.property.type !== 'Identifier'
  ) {
    return false;
  }
  const { name: holder } = callee.object;
  const { name: method } = callee.property;
  if (GLOBAL_FETCH_HOLDERS.includes(holder) && method === 'fetch') {
    return true;
  }
  return bindings.get(holder)?.client.methods.includes(method) ?? false;
}

export function isNetworkCall(callee: Node, bindings: Map<string, ClientBinding>): boolean {
  if (callee.type === 'Identifier') {
    return callee.name === 'fetch' || isBoundCall(bindings.get(callee.name));
  }
  return isMemberCall(callee, bindings);
}
