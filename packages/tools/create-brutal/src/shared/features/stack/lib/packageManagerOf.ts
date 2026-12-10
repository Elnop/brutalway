import { PNPM } from '#src/shared/features/stack/configs/PackageManagerConfig.ts';
import type { Answers, PackageManager } from '#src/shared/features/stack/StackTypes.ts';

export function packageManagerOf(answers: Answers): PackageManager {
  return answers['package-manager'] === PNPM ? PNPM : 'npm';
}
