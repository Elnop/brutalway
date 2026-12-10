import { DOUBLE_FILE } from '#src/features/test-mirror/TestMirrorConfig.ts';
import { SOURCE_FILE } from '#src/shared/features/source-names/SourceNamesConfig.ts';

export function withoutExtension(path: string): string {
  return path.replace(DOUBLE_FILE, '').replace(SOURCE_FILE, '');
}
