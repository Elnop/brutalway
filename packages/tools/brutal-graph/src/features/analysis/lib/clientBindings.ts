import type { EcmaScriptModule, Program } from 'oxc-parser';
import { importedBindings } from '#src/features/analysis/lib/importedBindings.ts';
import { addInstanceBindings } from '#src/features/analysis/lib/addInstanceBindings.ts';
import { requiredBindings } from '#src/features/analysis/lib/requiredBindings.ts';
import type { ClientBinding } from '#src/features/analysis/types/ExternalsTypes.ts';

export function clientBindings(
  program: Program,
  module: EcmaScriptModule,
): Map<string, ClientBinding> {
  const bindings = new Map([...importedBindings(module), ...requiredBindings(program)]);
  addInstanceBindings(program, bindings);
  return bindings;
}
