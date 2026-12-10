import { dirname, join } from 'node:path';
import {
  EXEMPT_IMPORT,
  INTEGRATION_FOLDER,
} from '#src/features/integration-bound/IntegrationBoundConfig.ts';
import { allowedImports, entriesOf } from '#src/features/integration-bound/lib/allowedImports.ts';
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
): string[] {
  const allowed = allowedImports(entries);
  return runtimeImports.filter(
    (imported) =>
      imported.startsWith(`${root}/`) && !allowed.has(imported) && !EXEMPT_IMPORT.test(imported),
  );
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
      const entries = entriesOf(unitName(test.source, platforms), folder, modules, platforms);
      const [entry] = entries;
      if (entry === undefined) return [];
      return outOfBound(test, entries, root).map((imported) => {
        const path = shown(test.source);
        const values = { path, imported: shown(imported), entry: shown(entry.source) };
        const message = fillMessage('integrationBound.outOfBound', values);
        return { rule: 'integration-bound', path, message };
      });
    });
}
