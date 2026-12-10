import type { MirrorScan } from '#src/features/test-mirror/TestMirrorTypes.ts';
import { withoutExtension } from '#src/features/test-mirror/lib/withoutExtension.ts';
import { platformBase } from '#src/shared/features/source-names/lib/platformBase.ts';
import { isSource } from '#src/shared/features/source-names/lib/unitName.ts';

export function sourcePaths(scan: MirrorScan): Set<string> {
  const paths = new Set<string>();
  for (const file of scan.sources.files.filter(isSource)) {
    paths.add(withoutExtension(file));
    paths.add(withoutExtension(platformBase(file, scan.platforms)));
  }
  return paths;
}
