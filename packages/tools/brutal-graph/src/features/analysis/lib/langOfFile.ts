import { langOfPath } from '#src/features/analysis/lib/langOfPath.ts';
import type { Lang } from '#src/shared/graph-format/GraphTypes.ts';

export function langOfFile(path: string): Lang {
  return path.endsWith('.css') ? 'css' : langOfPath(path);
}
