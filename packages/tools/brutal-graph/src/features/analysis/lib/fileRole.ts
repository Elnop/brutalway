import { ROLE_RULES } from '#src/features/analysis/configs/RolesConfig.ts';
import { isTestPath } from '#src/features/analysis/lib/isTestPath.ts';
import type { Role } from '#src/shared/graph-format/GraphTypes.ts';

export function fileRole(relativeToProject: string): Role {
  if (isTestPath(relativeToProject)) {
    return 'test';
  }
  const rule = ROLE_RULES.find(({ pattern }) => pattern.test(relativeToProject));
  return rule?.role ?? 'module';
}
