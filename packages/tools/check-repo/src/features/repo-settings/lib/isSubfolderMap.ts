import { isRecord } from '#src/features/repo-settings/lib/isRecord.ts';
import { isStringList } from '#src/features/repo-settings/lib/isStringList.ts';

function isPlainFolderKey(key: string): boolean {
  return key !== '' && !key.startsWith('./') && !key.startsWith('/') && !key.endsWith('/');
}

export function isSubfolderMap(value: unknown): value is Record<string, string[]> {
  return (
    isRecord(value) &&
    Object.keys(value).every(isPlainFolderKey) &&
    Object.values(value).every(isStringList)
  );
}
