import type { EcmaScriptModule } from 'oxc-parser';
import { clientOf } from '#src/features/analysis/lib/clientOf.ts';
import type { ClientBinding } from '#src/features/analysis/types/ExternalsTypes.ts';

function importedName(kind: string, name: string | null): string {
  if (kind === 'Default') {
    return 'default';
  }
  return kind === 'Name' && name !== null ? name : 'namespace';
}

export function importedBindings(module: EcmaScriptModule): [string, ClientBinding][] {
  return module.staticImports.flatMap((statement) => {
    const client = clientOf(statement.moduleRequest.value);
    if (client === null) {
      return [];
    }
    return statement.entries
      .filter((entry) => !entry.isType)
      .map((entry): [string, ClientBinding] => [
        entry.localName.value,
        {
          client,
          imported: importedName(entry.importName.kind, entry.importName.name),
          base: null,
          unresolvedBase: false,
        },
      ]);
  });
}
