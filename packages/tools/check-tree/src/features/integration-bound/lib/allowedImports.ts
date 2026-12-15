import type { ImportedModule } from '#src/shared/features/imported-modules/ImportedModuleTypes.ts';
import type { Resolve } from '#src/features/integration-bound/IntegrationBoundTypes.ts';
import { isSource, unitName } from '#src/shared/features/source-names/lib/unitName.ts';

export function entriesOf(
  name: string,
  folder: string,
  modules: readonly ImportedModule[],
  platforms: readonly string[] | undefined,
): ImportedModule[] {
  return modules.filter(
    ({ source }) =>
      source.startsWith(`${folder}/`) &&
      !source.slice(folder.length + 1).includes('/') &&
      isSource(source) &&
      unitName(source, platforms) === name,
  );
}

export function allowedImports(entries: readonly ImportedModule[], resolve: Resolve): Set<string> {
  return new Set(
    entries.flatMap(({ source, runtimeImports }) => [source, ...runtimeImports].map(resolve)),
  );
}
