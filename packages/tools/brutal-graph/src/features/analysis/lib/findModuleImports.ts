import type { EcmaScriptModule } from 'oxc-parser';
import type { RawImport } from '#src/features/analysis/types/ImportsTypes.ts';

const QUOTES = new Set(['"', "'"]);

function findStaticImports(module: EcmaScriptModule): RawImport[] {
  return module.staticImports.map((entry) => ({
    specifier: entry.moduleRequest.value,
    offset: entry.moduleRequest.start,
    kind:
      entry.entries.length > 0 && entry.entries.every((binding) => binding.isType)
        ? 'type'
        : 'static',
  }));
}

function findReexports(module: EcmaScriptModule): RawImport[] {
  return module.staticExports.flatMap((statement) =>
    statement.entries.flatMap((entry) =>
      entry.moduleRequest === null
        ? []
        : [
            {
              specifier: entry.moduleRequest.value,
              kind: 'reexport' as const,
              offset: entry.moduleRequest.start,
            },
          ],
    ),
  );
}

function findDynamicImports(module: EcmaScriptModule, code: string): RawImport[] {
  return module.dynamicImports.flatMap(({ moduleRequest }) => {
    const raw = code.slice(moduleRequest.start, moduleRequest.end);
    const quote = raw.charAt(0);
    if (!QUOTES.has(quote) || !raw.endsWith(quote)) {
      return [];
    }
    return [{ specifier: raw.slice(1, -1), kind: 'dynamic' as const, offset: moduleRequest.start }];
  });
}

export function findModuleImports(module: EcmaScriptModule, code: string): RawImport[] {
  return [
    ...findStaticImports(module),
    ...findReexports(module),
    ...findDynamicImports(module, code),
  ];
}
