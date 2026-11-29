import { basename, dirname } from 'node:path';
import { LOCALES_FOLDER } from '#src/features/tree-violations/features/layout/LayoutConfig.ts';
import { localesLayer } from '#src/features/tree-violations/features/layout/lib/localesLayer.ts';
import { fillMessage } from '#src/shared/messages/fillMessage.ts';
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
        message: fillMessage('layout.notALayer', { path, folder: dirname(path) }),
      },
    ],
  };
}

function featureChild(path: string, categories: ReadonlySet<string>): ChildLayer {
  const layer = FEATURE_LAYERS.get(basename(path));
  if (layer !== undefined) return { layer, violations: [] };
  if (basename(path) === LOCALES_FOLDER) return { layer: 'locales', violations: [] };
  return kindFolder(path, categories, fillMessage('layout.featureKindReason'));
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
    return kindFolder(path, categories, `${dirname(path)}/ holds its files and kind folders only`);
  }
  return { layer: 'free', violations: [] };
}
