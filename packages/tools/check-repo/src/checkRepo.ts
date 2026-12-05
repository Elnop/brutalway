#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { MANIFEST_NAME } from '#src/features/exact-versions/ExactVersionsConfig.ts';
import { allowedSubfolderViolations } from '#src/features/subfolders/allowedSubfolderViolations.ts';
import { exactVersionViolations } from '#src/features/exact-versions/lib/exactVersionViolations.ts';
import { readRepoSettings } from '#src/features/repo-settings/lib/readRepoSettings.ts';
import type { Violation } from '#src/shared/violations/ViolationTypes.ts';
import { committableFiles } from '#src/features/tracked-files/committableFiles.ts';

try {
  const cwd = process.cwd();
  const settings = readRepoSettings(MANIFEST_NAME);
  const files = committableFiles(cwd);
  const manifests = files
    .filter((file) => basename(file) === MANIFEST_NAME)
    .map((path) => ({ path, content: readFileSync(path, 'utf8') }));
  const violations: Violation[] = [
    ...exactVersionViolations(manifests, settings),
    ...allowedSubfolderViolations(files, settings.allowedSubfolders),
  ];
  for (const violation of violations) console.error(violation.message);
  process.exitCode = violations.length === 0 ? 0 : 1;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
