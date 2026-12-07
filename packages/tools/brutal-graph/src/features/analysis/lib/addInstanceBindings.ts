import type { Node, Program } from 'oxc-parser';
import { BASE_URL_KEYS } from '#src/features/analysis/configs/ExternalsConfig.ts';
import { factoryOf } from '#src/features/analysis/lib/factoryOf.ts';
import { findNodes } from '#src/features/analysis/lib/findNodes.ts';
import { optionValueOf } from '#src/features/analysis/lib/optionValueOf.ts';
import { urlTextOf } from '#src/features/analysis/lib/urlTextOf.ts';
import type { BaseUrl, ClientBinding } from '#src/features/analysis/types/ExternalsTypes.ts';

function baseOf(options: Node | undefined): BaseUrl | null {
  for (const key of BASE_URL_KEYS) {
    const value = optionValueOf(options, key);
    if (value !== null) {
      const base = urlTextOf(value);
      return { base, unresolvedBase: base === null };
    }
  }
  return null;
}

export function addInstanceBindings(program: Program, bindings: Map<string, ClientBinding>): void {
  for (const factory of findNodes(program, factoryOf)) {
    const parent = bindings.get(factory.parent);
    if (parent !== undefined && parent.client.factories.includes(factory.method)) {
      bindings.set(factory.name, {
        client: parent.client,
        imported: parent.client.callable[0] ?? 'default',
        ...(baseOf(factory.options) ?? {
          base: parent.base,
          unresolvedBase: parent.unresolvedBase,
        }),
      });
    }
  }
}
