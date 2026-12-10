import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ExceptionSettings } from '#src/features/settings/SettingsTypes.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

function isCountRecord(value: unknown): value is Record<string, number> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((count) => Number.isInteger(count) && Number(count) >= 0)
  );
}

function parseManifest(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    throw new Error(fillMessage('invalidManifest'));
  }
}

export function readSettings(cwd: string): ExceptionSettings {
  const path = join(cwd, 'package.json');
  if (!existsSync(path)) return { newRules: {} };
  const manifest = parseManifest(path);
  const settings: unknown =
    typeof manifest === 'object' && manifest !== null
      ? Reflect.get(manifest, 'check-exceptions')
      : undefined;
  if (settings === undefined) return { newRules: {} };
  const newRules: unknown =
    typeof settings === 'object' && settings !== null
      ? Reflect.get(settings, 'newRules')
      : undefined;
  if (newRules !== undefined && !isCountRecord(newRules)) {
    throw new Error(fillMessage('invalidSettings'));
  }
  return { newRules: newRules ?? {} };
}
