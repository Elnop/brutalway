import { log } from '@clack/prompts';
import type { UpdateResult } from '#src/features/update/UpdateTypes.ts';
import { packageManagerOf } from '#src/shared/features/stack/lib/packageManagerOf.ts';
import type { BrutalwayState } from '#src/shared/features/stack/StackTypes.ts';

export function reportUpdate(result: UpdateResult, from: BrutalwayState, to: BrutalwayState): void {
  if (result.attached !== undefined) {
    const { identical, total } = result.attached;
    log.info(
      `${String(identical)} of ${String(total)} files are unchanged since ${from.createBrutal}`,
    );
  }
  for (const file of result.conflicts) log.warn(`conflict in ${file}: resolve it, then git add it`);
  for (const key of result.packageConflicts) {
    log.warn(
      `package.json: ${key} changed in the project and the template, the project's value was kept`,
    );
  }
  const manager = packageManagerOf(to.options);
  log.success(
    result.changed
      ? `updated to ${to.createBrutal}: review, run ${manager} install and check, then commit`
      : `no file changes from ${from.createBrutal} to ${to.createBrutal}: commit .brutalway.json`,
  );
}
