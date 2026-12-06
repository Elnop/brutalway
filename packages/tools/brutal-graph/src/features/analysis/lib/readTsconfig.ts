import { folderOf } from '#src/features/analysis/lib/folderOf.ts';
import { normalizePath } from '#src/features/analysis/lib/normalizePath.ts';
import { parseJsonc } from '#src/features/analysis/lib/parseJsonc.ts';
import { readCompilerOptions } from '#src/features/analysis/lib/readCompilerOptions.ts';
import { readTsconfigPaths } from '#src/features/analysis/lib/readTsconfigPaths.ts';
import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';
import type { TsconfigLayer, TsconfigPaths } from '#src/features/analysis/types/ResolutionTypes.ts';

function parentPaths(fs: SourceFs, configPath: string, extendsField: unknown): string[] {
  const specifiers = Array.isArray(extendsField) ? extendsField : [extendsField];
  return specifiers
    .filter((specifier) => typeof specifier === 'string' && specifier.startsWith('.'))
    .map((specifier) => normalizePath(folderOf(configPath), String(specifier)))
    .filter((path) => path !== null)
    .map((path) => (fs.paths.includes(path) || path.endsWith('.json') ? path : `${path}.json`));
}

function ownLayer(configPath: string, text: string): TsconfigLayer {
  const baseUrl = readCompilerOptions(text)?.['baseUrl'];
  const paths = readTsconfigPaths(text);
  return {
    paths: paths === null ? null : { value: paths, folder: folderOf(configPath) },
    baseFolder: typeof baseUrl === 'string' ? normalizePath(folderOf(configPath), baseUrl) : null,
  };
}

function overlay(parent: TsconfigLayer, child: TsconfigLayer): TsconfigLayer {
  return { paths: child.paths ?? parent.paths, baseFolder: child.baseFolder ?? parent.baseFolder };
}

async function readLayer(
  fs: SourceFs,
  configPath: string,
  seen: Set<string>,
): Promise<TsconfigLayer | null> {
  const text = seen.has(configPath) ? null : await fs.read(configPath);
  seen.add(configPath);
  if (text === null) {
    return null;
  }
  let layer: TsconfigLayer = { paths: null, baseFolder: null };
  for (const parentPath of parentPaths(fs, configPath, parseJsonc(text)?.['extends'])) {
    const parent = await readLayer(fs, parentPath, seen);
    layer = parent ? overlay(layer, parent) : layer;
  }
  return overlay(layer, ownLayer(configPath, text));
}

export async function readTsconfig(
  fs: SourceFs,
  tsconfigPath: string,
): Promise<TsconfigPaths | null> {
  const layer = await readLayer(fs, tsconfigPath, new Set());
  if (layer === null) {
    return null;
  }
  return {
    baseFolder: layer.baseFolder ?? layer.paths?.folder ?? folderOf(tsconfigPath),
    paths: layer.paths?.value ?? {},
  };
}
