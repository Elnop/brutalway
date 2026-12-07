import type { Node } from 'oxc-parser';
import { requestTextOf } from '#src/features/analysis/lib/requestTextOf.ts';
import { urlTextOf } from '#src/features/analysis/lib/urlTextOf.ts';

export function urlTextOfArgument(argument: Node | undefined): string | null {
  if (argument === undefined || argument.type === 'SpreadElement') {
    return null;
  }
  return argument.type === 'ObjectExpression' ? requestTextOf(argument) : urlTextOf(argument);
}
