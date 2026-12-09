import { localesChecks } from '#src/features/tree-violations/features/layout/lib/localesChecks.ts';
import { rootFiles } from '#src/features/tree-violations/features/layout/lib/rootFiles.ts';
import type { FilesCheck } from '#src/features/tree-violations/features/layout/LayoutTypes.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

export function rootChecks(
  check: Exclude<FilesCheck, 'groups' | 'none'>,
  name: string,
  files: readonly string[],
): Violation[] {
  if (check === 'sharedRoot') {
    return rootFiles(name, files, 'shared-root-files', (listed) =>
      fillMessage('layout.sharedRootFiles', { name, listed }),
    );
  }
  if (check === 'layerRoot') {
    return rootFiles(name, files, 'layer-root-files', (listed) =>
      fillMessage('layout.layerRootFiles', { name, listed }),
    );
  }
  return localesChecks(name, check, files);
}
