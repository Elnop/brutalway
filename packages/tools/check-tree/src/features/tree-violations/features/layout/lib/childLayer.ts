import { basename } from 'node:path';
import { LOCALES_FOLDER } from '#src/features/tree-violations/features/layout/LayoutConfig.ts';
import { localesLayer } from '#src/features/tree-violations/features/layout/lib/localesLayer.ts';
import type {
  ChildLayer,
  Layer,
} from '#src/features/tree-violations/features/layout/LayoutTypes.ts';

const SOURCE_LAYERS = new Map<string, Layer>([
  ['app', 'router'],
  ['features', 'features'],
  ['shared', 'sharedFeatures'],
]);
const FEATURE_LAYERS = new Map<string, Layer>([
  ['features', 'features'],
  ['shared', 'sharedFeatures'],
]);

function kindFolder(path: string, categories: ReadonlySet<string>, reason: string): ChildLayer {
  if (categories.has(basename(path))) return { layer: 'kind', violations: [] };
  return {
    layer: 'free',
    violations: [
      {
        rule: 'not-a-kind-folder',
        path,
        message: `${path} is not a kind folder: ${reason}`,
      },
    ],
  };
}

function sourceChild(path: string): ChildLayer {
  const layer = SOURCE_LAYERS.get(basename(path));
  if (layer !== undefined) return { layer, violations: [] };
  return {
    layer: 'free',
    violations: [
      {
        rule: 'not-a-layer',
        path,
        message: `${path} is not a layer: move it into app/, features/ or shared/`,
      },
    ],
  };
}

function featureChild(path: string, categories: ReadonlySet<string>): ChildLayer {
  const layer = FEATURE_LAYERS.get(basename(path));
  if (layer !== undefined) return { layer, violations: [] };
  if (basename(path) === LOCALES_FOLDER) return { layer: 'locales', violations: [] };
  return kindFolder(path, categories, 'move it into features/ or shared/, or spread its files');
}

export function childLayer(
  layer: Layer,
  path: string,
  categories: ReadonlySet<string>,
): ChildLayer {
  if (layer === 'source') return sourceChild(path);
  if (layer === 'features' || layer === 'sharedFeatures') {
    return { layer: 'feature', violations: [] };
  }
  if (layer === 'feature') return featureChild(path, categories);
  if (layer === 'router') return { layer: 'router', violations: [] };
  if (layer === 'locales' || layer === 'language') return localesLayer(layer, path);
  if (layer === 'kind') {
    return kindFolder(path, categories, 'rename it or move it up');
  }
  return { layer: 'free', violations: [] };
}
