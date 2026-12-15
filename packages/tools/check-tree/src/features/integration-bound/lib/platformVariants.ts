import { basename, extname } from 'node:path';
import type { Resolve } from '#src/features/integration-bound/IntegrationBoundTypes.ts';
import type { ImportedModule } from '#src/shared/features/imported-modules/ImportedModuleTypes.ts';
import { TEST_FILE } from '#src/shared/features/source-names/SourceNamesConfig.ts';
import { platformOf } from '#src/shared/features/source-names/lib/platformOf.ts';

export function keepPath(path: string): string {
  return path;
}

export function testPlatform(
  testSource: string,
  platforms: readonly string[] | undefined,
): string | undefined {
  return platformOf(basename(testSource).replace(TEST_FILE, '.ts'), platforms);
}

function variantPath(path: string, platform: string): string {
  const extension = extname(path);
  return `${path.slice(0, path.length - extension.length)}.${platform}${extension}`;
}

export function resolverFor(
  platform: string,
  modules: readonly ImportedModule[],
  platforms: readonly string[] | undefined,
): Resolve {
  const sources = new Set(modules.map(({ source }) => source));
  return (path) => {
    if (platformOf(path, platforms) !== undefined) return path;
    const variant = variantPath(path, platform);
    return sources.has(variant) ? variant : path;
  };
}

export function platformEntries(
  platform: string,
  candidates: readonly ImportedModule[],
  platforms: readonly string[] | undefined,
): ImportedModule[] {
  const code = candidates.filter(({ source }) => !source.endsWith('.json'));
  const entry =
    code.find(({ source }) => platformOf(source, platforms) === platform) ??
    code.find(({ source }) => platformOf(source, platforms) === undefined);
  return entry === undefined ? [] : [entry];
}
