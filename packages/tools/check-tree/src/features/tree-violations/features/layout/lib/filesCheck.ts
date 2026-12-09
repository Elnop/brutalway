import type {
  FilesCheck,
  Layer,
} from '#src/features/tree-violations/features/layout/LayoutTypes.ts';

export function filesCheck(layer: Layer, holdsEntries: boolean): FilesCheck {
  if (layer === 'shared') return 'sharedRoot';
  if (layer === 'domain' || layer === 'features' || layer === 'domains') return 'layerRoot';
  if (layer === 'locales') return 'locales';
  if (layer === 'language') return 'language';
  return layer === 'router' || holdsEntries ? 'none' : 'groups';
}
