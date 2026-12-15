import { basename, dirname } from 'node:path';
import type { Resolve } from '#src/features/integration-bound/IntegrationBoundTypes.ts';
import type { ImportedModule } from '#src/shared/features/imported-modules/ImportedModuleTypes.ts';
import { TEST_FILE } from '#src/shared/features/source-names/SourceNamesConfig.ts';
import { platformOf } from '#src/shared/features/source-names/lib/platformOf.ts';
import { isSource, unitName } from '#src/shared/features/source-names/lib/unitName.ts';

export function keepPath(path: string): string {
  return path;
}

export function testPlatform(
  testSource: string,
  platforms: readonly string[] | undefined,
): string | undefined {
  return platformOf(basename(testSource).replace(TEST_FILE, '.ts'), platforms);
}

export function resolverFor(
  platform: string,
  modules: readonly ImportedModule[],
  platforms: readonly string[] | undefined,
): Resolve {
  return (path) => {
    if (platformOf(path, platforms) !== undefined) return path;
    const name = unitName(path, platforms);
    const variant = modules.find(
      ({ source }) =>
        dirname(source) === dirname(path) &&
        isSource(source) &&
        unitName(source, platforms) === name &&
        platformOf(source, platforms) === platform,
    );
    return variant?.source ?? path;
  };
}

export function platformEntries(
  platform: string,
  candidates: readonly ImportedModule[],
  platforms: readonly string[] | undefined,
): ImportedModule[] {
  const entry =
    candidates.find(({ source }) => platformOf(source, platforms) === platform) ??
    candidates.find(({ source }) => platformOf(source, platforms) === undefined);
  return entry === undefined ? [] : [entry];
}
