import { existsSync, readFileSync } from 'node:fs';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { KnownViolation } from '#src/shared/features/violations/ViolationTypes.ts';

function isKnownViolation(value: unknown): value is KnownViolation {
  if (typeof value !== 'object' || value === null) return false;
  if (!('rule' in value) || !('path' in value)) return false;
  const count = 'count' in value ? value.count : undefined;
  return (
    typeof value.rule === 'string' &&
    typeof value.path === 'string' &&
    (count === undefined || typeof count === 'number')
  );
}

export function readKnownViolations(file: string): KnownViolation[] {
  if (!existsSync(file)) return [];
  const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(parsed) || !parsed.every(isKnownViolation)) {
    throw new Error(fillMessage('knownViolations.invalidFile', { file }));
  }
  return parsed;
}
