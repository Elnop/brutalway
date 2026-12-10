import { consumerViolations } from '#src/features/shared-consumers/lib/consumerViolations.ts';
import { groupViolations } from '#src/features/shared-consumers/lib/groupViolations.ts';
import type { ImportedModule } from '#src/features/shared-consumers/SharedConsumersTypes.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

export function sharedChecks(
  checkedFolder: string,
  modules: readonly ImportedModule[],
  platforms?: readonly string[],
): Violation[] {
  const sourceModules = modules.filter(({ source }) => !source.startsWith('test/'));
  return [
    ...consumerViolations(checkedFolder, sourceModules, platforms),
    ...groupViolations(checkedFolder, sourceModules, platforms),
  ];
}
