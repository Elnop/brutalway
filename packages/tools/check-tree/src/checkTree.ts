#!/usr/bin/env node
import { existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import { treeViolations } from '#src/features/tree-violations/lib/treeViolations.ts';
import { cruiseImports } from '#src/features/shared-consumers/lib/cruiseImports.ts';
import { sharedChecks } from '#src/features/shared-consumers/lib/sharedChecks.ts';
import { KNOWN_VIOLATIONS_FILE } from '#src/features/known-violations/KnownViolationsConfig.ts';
import { reportedViolations } from '#src/features/known-violations/lib/reportedViolations.ts';
import {
  shrinkKnownViolations,
  unknownViolations,
  writeKnownViolations,
} from '#src/features/known-violations/lib/knownViolations.ts';
import * as kindContent from '#src/features/kind-folder-content/lib/kindFolderContentViolations.ts';
import { readTreeSettings } from '#src/features/tree-settings/readTreeSettings.ts';
import { INTEGRATION_FOLDER } from '#src/features/integration-bound/IntegrationBoundConfig.ts';
import * as bound from '#src/features/integration-bound/lib/integrationBoundViolations.ts';
import { TEST_FOLDER } from '#src/shared/features/source-names/SourceNamesConfig.ts';
import { MIRRORED_FOLDERS } from '#src/features/test-mirror/TestMirrorConfig.ts';
import { testMirrorViolations } from '#src/features/test-mirror/lib/testMirrorViolations.ts';
import { readPackageNames } from '#src/features/test-mirror/lib/readPackageNames.ts';
import { applyMoves } from '#src/features/test-mirror/lib/applyMoves.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    categories: { type: 'string' },
    platforms: { type: 'string' },
    'root-entries': { type: 'boolean' },
    fix: { type: 'boolean' },
    'write-known-violations': { type: 'boolean' },
    'shrink-known-violations': { type: 'boolean' },
  },
});
const SOURCE_FOLDER = 'src';
const folder = positionals[0] ?? SOURCE_FOLDER;
function holdsSourceFolder(path: string): boolean {
  return statSync(join(path, SOURCE_FOLDER), { throwIfNoEntry: false })?.isDirectory() === true;
}
function listFlag(flag: string | undefined): string[] | undefined {
  return flag?.split(',').map((entry) => entry.trim());
}
try {
  if (holdsSourceFolder(folder)) {
    throw new Error(fillMessage('checkTree.projectRoot', { folder }));
  }
  if (values['write-known-violations'] === true && values['shrink-known-violations'] === true) {
    throw new Error(fillMessage('checkTree.bothKnownFlags'));
  }
  const settings = readTreeSettings('package.json');
  const categories = listFlag(values.categories) ?? settings.categories;
  const platforms = listFlag(values.platforms) ?? settings.platforms;
  const integrationRoot = join(dirname(folder), TEST_FOLDER, INTEGRATION_FOLDER);
  const packageNames = readPackageNames(join(dirname(resolve(folder)), 'package.json'));
  const extraRoots = existsSync(integrationRoot) ? [integrationRoot] : [];
  async function currentViolations(): Promise<Violation[]> {
    const modules = await cruiseImports(folder, extraRoots);
    return [
      ...treeViolations(resolve(folder), categories, {
        rootEntries: values['root-entries'] === true || settings.rootEntries === true,
        platforms,
      }),
      ...sharedChecks(folder, modules, platforms),
      ...bound.integrationBoundViolations(folder, modules, platforms),
      ...testMirrorViolations(resolve(folder), platforms, packageNames),
      ...kindContent.kindFolderContentViolations(resolve(folder), platforms),
    ];
  }
  let violations = await currentViolations();
  if (values.fix === true) {
    const moves = reportedViolations(violations, KNOWN_VIOLATIONS_FILE).flatMap(
      ({ move }) => move ?? [],
    );
    const base = dirname(resolve(folder));
    const keep = [
      resolve(folder).slice(base.length + 1),
      ...MIRRORED_FOLDERS.map((mirror) => `${TEST_FOLDER}/${mirror}`),
    ];
    for (const { from, to } of applyMoves(base, moves, keep)) {
      process.stdout.write(`moved ${from} to ${to}\n`);
    }
    violations = await currentViolations();
  }
  if (values['write-known-violations'] === true) {
    writeKnownViolations(violations, KNOWN_VIOLATIONS_FILE);
  } else {
    if (values['shrink-known-violations'] === true) {
      shrinkKnownViolations(violations, KNOWN_VIOLATIONS_FILE);
    }
    const reported = unknownViolations(violations, KNOWN_VIOLATIONS_FILE);
    for (const violation of reported) console.error(violation);
    process.exitCode = reported.length === 0 ? 0 : 1;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
