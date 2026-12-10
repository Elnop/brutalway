import { dirname, normalize } from 'node:path';
import type { CheckedPaths } from '#src/shared/features/checked-paths/CheckedPathsTypes.ts';

export function checkedPaths(checkedFolder: string): CheckedPaths {
  const root = normalize(checkedFolder).replace(/\/$/u, '');
  const parent = dirname(root);
  return {
    root,
    shown: (path) => (parent === '.' ? path : path.slice(parent.length + 1)),
  };
}
