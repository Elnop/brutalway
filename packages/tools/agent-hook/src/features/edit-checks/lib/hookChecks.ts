import { dirname, join, relative } from 'node:path';
import type { HookCheck, HookScope } from '#src/features/edit-checks/EditChecksTypes.ts';
import { docLinksCheck } from '#src/features/edit-checks/lib/docLinksCheck.ts';
import { insideProject } from '#src/features/edit-checks/lib/insideProject.ts';
import { oxlintCheck } from '#src/features/edit-checks/lib/oxlintCheck.ts';
import { repoCheck } from '#src/features/edit-checks/lib/repoCheck.ts';
import { stylelintCheck } from '#src/features/edit-checks/lib/stylelintCheck.ts';
import type { HookEdit } from '#src/shared/features/hook-edit/HookEditTypes.ts';
import { vendoredFolder } from '#src/shared/features/vendored/vendoredFolder.ts';

function isVendored(root: string, file: string, vendored: string[]) {
  return vendoredFolder(relative(root, file), vendored) !== undefined;
}

function treeChecks(root: string, fromRoot: string, { trees }: HookScope): HookCheck[] {
  return trees
    .filter((folder) =>
      [folder, join(dirname(folder), 'test')].some((checked) => fromRoot.startsWith(`${checked}/`)),
    )
    .map((tree) => ({
      label: `check-tree found problems in ${tree}`,
      command: 'check-tree',
      args: [tree],
      cwd: root,
    }));
}

export function hookChecks(
  root: string,
  { file, created }: Pick<HookEdit, 'file' | 'created'>,
  scope: HookScope,
): HookCheck[] {
  if (file === '' || !insideProject(root, file) || isVendored(root, file, scope.vendored ?? [])) {
    return [];
  }
  const fromRoot = relative(root, file);
  return [
    ...(/\.tsx?$/u.test(file) ? [oxlintCheck(root, file)] : []),
    ...stylelintCheck(root, fromRoot),
    ...repoCheck(root, created),
    ...docLinksCheck(root, file, created),
    ...(created ? treeChecks(root, fromRoot, scope) : []),
  ];
}
