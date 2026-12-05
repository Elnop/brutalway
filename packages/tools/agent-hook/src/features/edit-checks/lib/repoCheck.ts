import type { HookCheck } from '#src/features/edit-checks/EditChecksTypes.ts';
import { dependsOn } from '#src/features/edit-checks/lib/dependsOn.ts';

export function repoCheck(root: string, created: boolean): HookCheck[] {
  if (!created || !dependsOn(root, '@brutalway/check-repo')) return [];
  return [
    {
      label: 'check-repo found problems in the repository',
      command: 'check-repo',
      args: [],
      cwd: root,
    },
  ];
}
