import type { HookCheck } from '#src/features/edit-checks/EditChecksTypes.ts';
import { dependsOn } from '#src/features/edit-checks/lib/dependsOn.ts';

export function docLinksCheck(root: string, file: string, created: boolean): HookCheck[] {
  if (!(created || file.endsWith('.md')) || !dependsOn(root, '@brutalway/check-doc-links')) {
    return [];
  }
  return [
    {
      label: 'check-doc-links found problems in the docs',
      command: 'check-doc-links',
      args: ['--local'],
      cwd: root,
    },
  ];
}
