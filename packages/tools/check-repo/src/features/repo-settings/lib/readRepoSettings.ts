import { existsSync, readFileSync } from 'node:fs';
import { DEFAULT_REPO_SETTINGS } from '#src/features/repo-settings/RepoSettingsConfig.ts';
import { isPartialRepoSettings } from '#src/features/repo-settings/lib/isPartialRepoSettings.ts';
import { isRecord } from '#src/features/repo-settings/lib/isRecord.ts';
import type { RepoSettings } from '#src/shared/features/repo-settings/RepoSettingsTypes.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

function parseJson(content: string, file: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    throw new Error(fillMessage('repoSettings.invalidJson', { file }));
  }
}

export function readRepoSettings(file: string): RepoSettings {
  if (!existsSync(file)) return DEFAULT_REPO_SETTINGS;
  const parsed = parseJson(readFileSync(file, 'utf8'), file);
  if (!isRecord(parsed) || !('check-repo' in parsed)) return DEFAULT_REPO_SETTINGS;
  const config = parsed['check-repo'];
  if (!isPartialRepoSettings(config)) {
    throw new Error(fillMessage('repoSettings.invalid', { file }));
  }
  return { ...DEFAULT_REPO_SETTINGS, ...config };
}
