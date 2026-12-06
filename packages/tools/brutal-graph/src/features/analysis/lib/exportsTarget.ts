import { isRecord } from '#src/features/analysis/lib/isRecord.ts';
import { mappedTarget } from '#src/features/analysis/lib/mappedTarget.ts';

function subpathMap(exportsField: unknown): Record<string, unknown> {
  if (isRecord(exportsField) && Object.keys(exportsField).some((key) => key.startsWith('.'))) {
    return exportsField;
  }
  return { '.': exportsField };
}

export function exportsTarget(
  packageJson: Record<string, unknown>,
  subpath: string,
): string | null {
  const exportsField = packageJson['exports'];
  return exportsField === undefined ? null : mappedTarget(subpathMap(exportsField), subpath);
}
