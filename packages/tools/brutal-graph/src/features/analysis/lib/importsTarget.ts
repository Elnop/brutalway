import { isRecord } from '#src/features/analysis/lib/isRecord.ts';
import { mappedTarget } from '#src/features/analysis/lib/mappedTarget.ts';

export function importsTarget(
  packageJson: Record<string, unknown> | null,
  specifier: string,
): string | null {
  const importsField = packageJson?.['imports'];
  return isRecord(importsField) ? mappedTarget(importsField, specifier) : null;
}
