import { dirname, join } from 'node:path';
import { TEST_FOLDER } from '#src/shared/features/source-names/SourceNamesConfig.ts';
import { consumerViolations } from '#src/features/shared-consumers/lib/consumerViolations.ts';
import { groupViolations } from '#src/features/shared-consumers/lib/groupViolations.ts';
import type { ImportedModule } from '#src/shared/features/imported-modules/ImportedModuleTypes.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

export function sharedChecks(
  checkedFolder: string,
  modules: readonly ImportedModule[],
  platforms?: readonly string[],
): Violation[] {
  const testRoot = join(dirname(join(checkedFolder)), TEST_FOLDER);
  const sourceModules = modules.filter(({ source }) => !source.startsWith(`${testRoot}/`));
  return [
    ...consumerViolations(checkedFolder, sourceModules, platforms),
    ...groupViolations(checkedFolder, sourceModules, platforms),
  ];
}
