import { PACKAGE_FILE } from '#src/features/counts/CountsConfig.ts';
import { field } from '#src/features/counts/lib/field.ts';
import { parseJson } from '#src/features/counts/lib/parseJson.ts';
import { sizeOf } from '#src/features/counts/lib/sizeOf.ts';
import type { Snapshot } from '#src/shared/features/snapshot/SnapshotTypes.ts';

export function packageSettingCounts(snapshot: Snapshot): [string, number][] {
  const manifest = parseJson(snapshot.read(PACKAGE_FILE), PACKAGE_FILE);
  const docLinks = field(manifest, 'docLinks');
  return [
    ['check-repo ignore', sizeOf(field(field(manifest, 'check-repo'), 'ignore'))],
    ['check-doc-links ignore', sizeOf(field(docLinks, 'ignore'))],
    ['check-doc-links ignoreTargets', sizeOf(field(docLinks, 'ignoreTargets'))],
  ];
}
