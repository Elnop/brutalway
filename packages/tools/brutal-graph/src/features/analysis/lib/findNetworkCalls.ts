import type { EcmaScriptModule, Program } from 'oxc-parser';
import { clientBindings } from '#src/features/analysis/lib/clientBindings.ts';
import { findNodes } from '#src/features/analysis/lib/findNodes.ts';
import { isNetworkCall } from '#src/features/analysis/lib/isNetworkCall.ts';
import { networkTargetOf } from '#src/features/analysis/lib/networkTargetOf.ts';
import { urlArgumentOf } from '#src/features/analysis/lib/urlArgumentOf.ts';
import { urlTextOf } from '#src/features/analysis/lib/urlTextOf.ts';
import type { RawCall } from '#src/features/analysis/types/ImportsTypes.ts';

export function findNetworkCalls(program: Program, module: EcmaScriptModule): RawCall[] {
  const bindings = clientBindings(program, module);
  return findNodes(program, (node) => {
    if (node.type !== 'CallExpression' || !isNetworkCall(node.callee, bindings)) {
      return null;
    }
    const argument = urlArgumentOf(node.arguments[0]);
    const text = argument === null ? null : urlTextOf(argument);
    return { offset: node.start, target: networkTargetOf(text) };
  });
}
