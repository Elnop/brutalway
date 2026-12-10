#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { parseArgs } from 'node:util';
import { MANIFEST_NAME } from '#src/features/exact-versions/ExactVersionsConfig.ts';
import { allowedSubfolderViolations } from '#src/features/subfolders/allowedSubfolderViolations.ts';
import { exactVersionViolations } from '#src/features/exact-versions/lib/exactVersionViolations.ts';
import { KNOWN_VIOLATIONS_FILE } from '#src/features/known-violations/KnownViolationsConfig.ts';
import {
  shrinkKnownViolations,
  unknownViolations,
  writeKnownViolations,
} from '#src/features/known-violations/lib/knownViolations.ts';
import { readRepoSettings } from '#src/features/repo-settings/lib/readRepoSettings.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';
import { committableFiles } from '#src/features/tracked-files/committableFiles.ts';

try {
  const { values: options } = parseArgs({
    options: {
      'write-known-violations': { type: 'boolean' },
      'shrink-known-violations': { type: 'boolean' },
    },
  });
  if (options['write-known-violations'] === true && options['shrink-known-violations'] === true) {
    throw new Error(fillMessage('checkRepo.bothKnownFlags'));
  }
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
  if (options['write-known-violations'] === true) {
    writeKnownViolations(violations, KNOWN_VIOLATIONS_FILE);
    process.exit();
  }
  if (options['shrink-known-violations'] === true) {
    shrinkKnownViolations(violations, KNOWN_VIOLATIONS_FILE);
  }
  const problems = unknownViolations(violations, KNOWN_VIOLATIONS_FILE);
  for (const problem of problems) console.error(problem);
  process.exitCode = problems.length === 0 ? 0 : 1;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
