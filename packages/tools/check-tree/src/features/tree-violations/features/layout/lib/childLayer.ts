import { basename, dirname } from 'node:path';
import { LOCALES_FOLDER } from '#src/features/tree-violations/features/layout/LayoutConfig.ts';
import { localesLayer } from '#src/features/tree-violations/features/layout/lib/localesLayer.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type {
  ChildLayer,
  Layer,
} from '#src/features/tree-violations/features/layout/LayoutTypes.ts';

const SOURCE_LAYERS = new Map<string, Layer>([
  ['app', 'router'],
  ['features', 'features'],
  ['domains', 'domains'],
  ['shared', 'shared'],
]);
const DOMAIN_LAYERS = new Map<string, Layer>([
  ['features', 'features'],
  ['shared', 'shared'],
  ['domains', 'domains'],
]);
const SHARED_LAYERS = new Map<string, Layer>([
  ['features', 'features'],
  ['domains', 'domains'],
]);
const FEATURE_LAYERS = new Map<string, Layer>([
  ['features', 'features'],
  ['shared', 'shared'],
]);

type NamedLayer = {
  children: ReadonlyMap<string, Layer>;
  message: (values: { path: string; folder: string }) => string;
};

const NAMED_LAYERS = new Map<Layer, NamedLayer>([
  [
    'source',
    { children: SOURCE_LAYERS, message: (values) => fillMessage('layout.notALayer', values) },
  ],
  [
    'domain',
    { children: DOMAIN_LAYERS, message: (values) => fillMessage('layout.notInDomain', values) },
  ],
  [
    'shared',
    { children: SHARED_LAYERS, message: (values) => fillMessage('layout.notInShared', values) },
  ],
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

function layerChild({ children, message }: NamedLayer, path: string): ChildLayer {
  const layer = children.get(basename(path));
  if (layer !== undefined) return { layer, violations: [] };
  return {
    layer: 'free',
    violations: [
      {
        rule: 'not-a-layer',
        path,
        message: message({ path, folder: dirname(path) }),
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
  const named = NAMED_LAYERS.get(layer);
  if (named !== undefined) return layerChild(named, path);
  if (layer === 'features') return { layer: 'feature', violations: [] };
  if (layer === 'domains') return { layer: 'domain', violations: [] };
  if (layer === 'feature') return featureChild(path, categories);
  if (layer === 'router') return { layer: 'router', violations: [] };
  if (layer === 'locales' || layer === 'language') return localesLayer(layer, path);
  if (layer === 'kind') {
    return kindFolder(path, categories, `${dirname(path)}/ holds its files and kind folders only`);
  }
  return { layer: 'free', violations: [] };
}
