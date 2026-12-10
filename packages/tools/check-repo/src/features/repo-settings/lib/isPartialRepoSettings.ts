import type {
  IgnoredDependency,
  RepoSettings,
} from '#src/shared/features/repo-settings/RepoSettingsTypes.ts';
import { isStringList } from '#src/features/repo-settings/lib/isStringList.ts';
import { isSubfolderMap } from '#src/features/repo-settings/lib/isSubfolderMap.ts';
import { isRecord } from '#src/features/repo-settings/lib/isRecord.ts';

function isIgnoredDependency(value: unknown): value is IgnoredDependency {
  return (
    isRecord(value) &&
    typeof value['path'] === 'string' &&
    (value['dependency'] === undefined || typeof value['dependency'] === 'string')
  );
}

function isIgnoreList(value: unknown): value is IgnoredDependency[] {
  return Array.isArray(value) && value.every(isIgnoredDependency);
}

const SETTING_CHECKS = new Map<string, (value: unknown) => boolean>([
  ['dependencyTypes', isStringList],
  ['allowedSubfolders', isSubfolderMap],
  ['ignore', isIgnoreList],
]);

export function isPartialRepoSettings(value: unknown): value is Partial<RepoSettings> {
  return (
    isRecord(value) &&
    Object.entries(value).every(([key, entry]) => SETTING_CHECKS.get(key)?.(entry) === true)
  );
}
