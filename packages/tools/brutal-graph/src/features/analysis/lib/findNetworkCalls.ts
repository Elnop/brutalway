import type { EcmaScriptModule, Program } from 'oxc-parser';
import { callScopeOf } from '#src/features/analysis/lib/callScopeOf.ts';
import { findNodes } from '#src/features/analysis/lib/findNodes.ts';
import { networkCalleeOf } from '#src/features/analysis/lib/networkCalleeOf.ts';
import { networkTargetOf } from '#src/features/analysis/lib/networkTargetOf.ts';
import { urlTextOfArgument } from '#src/features/analysis/lib/urlTextOfArgument.ts';
import { withBase } from '#src/features/analysis/lib/withBase.ts';
import type { RawCall } from '#src/features/analysis/types/ImportsTypes.ts';

export function findNetworkCalls(program: Program, module: EcmaScriptModule): RawCall[] {
  const scope = callScopeOf(program, module);
  return findNodes(program, (node) => {
    const callee = node.type === 'CallExpression' ? networkCalleeOf(node.callee, scope) : null;
    if (node.type !== 'CallExpression' || callee === null) {
      return null;
    }
    const text = withBase(urlTextOfArgument(node.arguments[0]), callee.base);
    return { offset: node.start, target: networkTargetOf(text) };
  });
}
