import { dirname, join } from 'node:path';
import {
  EXEMPT_IMPORT,
  INTEGRATION_FOLDER,
} from '#src/features/integration-bound/IntegrationBoundConfig.ts';
import { allowedImports, entriesOf } from '#src/features/integration-bound/lib/allowedImports.ts';
import type { Resolve } from '#src/features/integration-bound/IntegrationBoundTypes.ts';
import {
  keepPath,
  platformEntries,
  resolverFor,
  testPlatform,
} from '#src/features/integration-bound/lib/platformVariants.ts';
import { checkedPaths } from '#src/shared/features/checked-paths/checkedPaths.ts';
import type { ImportedModule } from '#src/shared/features/imported-modules/ImportedModuleTypes.ts';
import { TEST_FILE, TEST_FOLDER } from '#src/shared/features/source-names/SourceNamesConfig.ts';
import { unitName } from '#src/shared/features/source-names/lib/unitName.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

function outOfBound(
  { runtimeImports }: ImportedModule,
  entries: readonly ImportedModule[],
  root: string,
  resolve: Resolve,
): string[] {
  const allowed = allowedImports(entries, resolve);
  return runtimeImports.filter(
    (imported) =>
      imported.startsWith(`${root}/`) &&
      !allowed.has(resolve(imported)) &&
      !EXEMPT_IMPORT.test(imported),
  );
}

function boundOf(
  test: ImportedModule,
  folder: string,
  modules: readonly ImportedModule[],
  platforms: readonly string[] | undefined,
): { entries: ImportedModule[]; resolve: Resolve } {
  const candidates = entriesOf(unitName(test.source, platforms), folder, modules, platforms);
  const platform = testPlatform(test.source, platforms);
  if (platform === undefined) return { entries: candidates, resolve: keepPath };
  return {
    entries: platformEntries(platform, candidates, platforms),
    resolve: resolverFor(platform, modules, platforms),
  };
}

export function integrationBoundViolations(
  base: string,
  modules: readonly ImportedModule[],
  platforms?: readonly string[],
): Violation[] {
  const { root, shown } = checkedPaths(base);
  const testRoot = join(dirname(root), TEST_FOLDER, INTEGRATION_FOLDER);
  return modules
    .filter(({ source }) => source.startsWith(`${testRoot}/`) && TEST_FILE.test(source))
    .flatMap((test) => {
      const folder = join(root, dirname(test.source.slice(testRoot.length + 1)));
      const { entries, resolve } = boundOf(test, folder, modules, platforms);
      const [entry] = entries;
      if (entry === undefined) return [];
      return outOfBound(test, entries, root, resolve).map((imported) => {
        const path = shown(test.source);
        const values = { path, imported: shown(imported), entry: shown(entry.source) };
        const message = fillMessage('integrationBound.outOfBound', values);
        return { rule: 'integration-bound', path, message };
      });
    });
}
