import type { LayerDeclaration, LayerScope } from '#src/features/app/AppTypes.ts';

const ONLY_KEY = 'a.only';

const LAYER_A: LayerDeclaration = {
  id: 'a',
  name: 'Calque A',
  description: 'Premier calque de test',
  views: ['simple'],
  nodeDecoration: (_context, key) =>
    key.startsWith('f:') ? { className: 'bg-layer-a', intensity: 0.5 } : null,
  edgeDecoration: () => ({ className: 'bg-layer-a-edge' }),
  folderBadge: (_context, key) =>
    key.startsWith('d:') ? { className: 'bg-badge-a', text: '2' } : null,
  legend: () => [{ label: 'marqué par A', swatch: 'bg-swatch-a' }],
  header: () => [{ label: 'Repères', value: '4' }],
  controls: (context) => [
    {
      id: 'a.only',
      label: 'Seulement A',
      hint: 'Option de test',
      checked: (context.layerState[ONLY_KEY] ?? []).includes('1'),
      action: { type: 'layerState', key: ONLY_KEY, values: ['1'] },
    },
  ],
  details: () => [{ label: 'Détail A', items: [{ label: 'main.ts', key: null, file: 0 }] }],
  options: {
    parse: (record) => ({
      state: ONLY_KEY in record ? { [ONLY_KEY]: record[ONLY_KEY] ?? [] } : {},
      ignored: Object.keys(record)
        .filter((key) => key !== ONLY_KEY)
        .map((key) => `${key}=${(record[key] ?? []).join(',')}`),
    }),
    serialize: (state) => (ONLY_KEY in state ? { [ONLY_KEY]: state[ONLY_KEY] ?? [] } : {}),
  },
};

const LAYER_B: LayerDeclaration = {
  id: 'b',
  name: 'Calque B',
  description: 'Second calque de test',
  views: ['simple'],
  legend: () => [{ label: 'marqué par B', swatch: 'bg-swatch-b' }],
};

export function fakeLayers(): LayerDeclaration[] {
  return [LAYER_A, LAYER_B];
}

export function fakeScope(view = 'simple'): LayerScope {
  return { view, layers: fakeLayers() };
}
