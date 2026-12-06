import { isRecord } from '#src/shared/graph-format/lib/jsonGuards.ts';
import { joinPath } from '#src/features/analysis/lib/joinPath.ts';
import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';

export async function readPackageJson(
  fs: SourceFs,
  folder: string,
): Promise<Record<string, unknown> | null> {
  const text = await fs.read(joinPath(folder, 'package.json'));
  if (text === null) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(text);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
