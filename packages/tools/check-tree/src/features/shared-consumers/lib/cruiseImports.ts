import { existsSync } from 'node:fs';
import { cruise } from 'dependency-cruiser';
import extractDepcruiseOptions from 'dependency-cruiser/config-utl/extract-depcruise-options';
import extractTSConfig from 'dependency-cruiser/config-utl/extract-ts-config';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { ImportedModule } from '#src/shared/features/imported-modules/ImportedModuleTypes.ts';

const CONFIG_FILES = [
  '.dependency-cruiser.js',
  '.dependency-cruiser.cjs',
  '.dependency-cruiser.mjs',
  '.dependency-cruiser.json',
];

export async function cruiseImports(
  root: string,
  extraRoots: readonly string[] = [],
): Promise<ImportedModule[]> {
  const configFile = CONFIG_FILES.find((file) => existsSync(file));
  if (configFile === undefined) {
    throw new Error(fillMessage('cruiseImports.noConfig', { files: CONFIG_FILES.join(', ') }));
  }
  const options = await extractDepcruiseOptions(`./${configFile}`);
  const tsConfigFile = options.tsConfig?.fileName;
  const result = await cruise(
    [root, ...extraRoots],
    { ...options, validate: false, tsPreCompilationDeps: true },
    {},
    { tsConfig: tsConfigFile === undefined ? undefined : extractTSConfig(tsConfigFile) },
  );
  if (typeof result.output === 'string') throw new Error(result.output);
  return result.output.modules.map(({ source, dependencies }) => ({
    source,
    imports: dependencies.map(({ resolved }) => resolved),
    runtimeImports: dependencies
      .filter(({ dependencyTypes }) => !dependencyTypes.includes('type-only'))
      .map(({ resolved }) => resolved),
  }));
}
