import type { Crumb } from '#src/features/app/AppTypes.ts';
import { ancestorsOf } from '#src/features/app/lib/ancestorsOf.ts';
import { lastSegment } from '#src/features/app/lib/lastSegment.ts';

export function crumbsOf(cwd: string, rootLabel: string): Crumb[] {
  return [
    { path: '', label: rootLabel, current: cwd === '' },
    ...ancestorsOf(cwd).map((path) => ({
      path,
      label: lastSegment(path),
      current: path === cwd,
    })),
  ];
}
