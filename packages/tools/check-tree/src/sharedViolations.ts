import { cruiseImports } from '#src/features/shared-consumers/lib/cruiseImports.ts';
import { sharedChecks } from '#src/features/shared-consumers/lib/sharedChecks.ts';

export async function sharedViolations(
  root: string,
  platforms?: readonly string[],
): Promise<string[]> {
  return sharedChecks(root, await cruiseImports(root), platforms).map(({ message }) => message);
}
