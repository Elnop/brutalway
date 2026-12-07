import type {
  BoxPaint,
  ExportFrame,
  ElementPaint,
  LegendEntry,
  SceneModel,
  ScenePaints,
  TextPaint,
} from '#src/features/app/AppTypes.ts';

const PLAIN_BOX: BoxPaint = {
  fill: '#ffffff',
  gradient: null,
  stroke: '#141414',
  strokeWidth: 2,
  dash: null,
  opacity: 1,
  shadow: null,
};

function textAt(text: string, dx: number): TextPaint {
  return {
    text,
    dx,
    dy: 18,
    fill: '#141414',
    size: 12,
    weight: '400',
    family: "'JetBrains Mono', ui-monospace, monospace",
    opacity: 1,
  };
}

function element(w: number, h: number, texts: TextPaint[], box = PLAIN_BOX): ElementPaint {
  return { box, w, h, parts: [], texts, icon: null };
}

const MODEL: SceneModel = {
  width: 500,
  height: 300,
  boxes: [
    {
      key: 'dir:src',
      path: 'src',
      rect: { x: 10, y: 20, w: 300, h: 240 },
      fill: 0,
      label: 'src/',
      count: '3',
      title: 'src — 3 fichiers',
      headTitle: 'Dossier',
      root: false,
      selected: false,
      dim: false,
      match: false,
    },
  ],
  nodes: [
    {
      key: 'file:0',
      rect: { x: 150, y: 80, w: 250, h: 36 },
      kind: 'file',
      variant: null,
      folder: false,
      role: 'module',
      label: 'a & <b>.ts',
      title: 'src/a.ts',
      meta: '2',
      sub: null,
      decoration: null,
      badge: null,
      selected: false,
      dim: true,
      match: false,
      onPath: false,
    },
  ],
  carets: [
    {
      key: 'dir:src',
      path: 'src',
      open: true,
      label: 'Replier src/',
      x: 12,
      y: 21,
      selected: false,
    },
  ],
  edges: [
    {
      edge: '0>1',
      tone: 'direct',
      decoration: { className: 'bg-edge-hot', text: '4' },
      from: { x: 30, y: 100 },
      to: { x: 150, y: 98 },
    },
    {
      edge: '1>2',
      tone: 'plain',
      decoration: null,
      from: { x: 30, y: 150 },
      to: { x: 150, y: 150 },
    },
  ],
};

const LEGEND: LegendEntry[] = [{ label: 'extérieur', swatch: 'bg-swatch-ext' }];

const PAINTS: ScenePaints = {
  boxes: [element(300, 240, [], { ...PLAIN_BOX, fill: '#faf8f3' })],
  heads: [
    element(300, 30, [textAt('src/', 34), textAt('3', 250)], { ...PLAIN_BOX, fill: '#e9e5da' }),
  ],
  nodes: [
    element(250, 36, [textAt('a & <b>.ts', 10)], { ...PLAIN_BOX, fill: '#cfe0f7', opacity: 0.22 }),
  ],
  carets: [
    element(28, 28, [{ ...textAt('▾', 14), size: 15, weight: '700' }], {
      ...PLAIN_BOX,
      fill: null,
      stroke: null,
    }),
  ],
  edges: [
    {
      stroke: '#c2410c',
      width: 2,
      dash: null,
      opacity: 1,
      count: {
        fill: '#9a3412',
        size: 12,
        weight: '700',
        family: 'sans-serif',
        opacity: 1,
        halo: '#ffffff',
        haloWidth: 3,
      },
    },
    { stroke: '#8a857a', width: 1.25, dash: null, opacity: 0.6, count: null },
  ],
  legend: {
    labelWidths: [40],
    frame: { ...PLAIN_BOX, strokeWidth: 0, stroke: null },
    label: { fill: '#141414', size: 12, weight: '400', family: 'sans-serif', opacity: 1 },
    swatches: [element(12, 12, [], { ...PLAIN_BOX, fill: '#efece4', strokeWidth: 1, dash: '3 2' })],
  },
  theme: {
    canvas: '#fbfaf7',
    chrome: '#ffffff',
    rule: '#141414',
    ink: '#141414',
    sansFamily: "'Space Grotesk', system-ui, sans-serif",
  },
};

const FRAME: ExportFrame = {
  scale: 1,
  window: { x: -14, y: -4, w: 438, h: 288 },
  width: 438,
  height: 376,
  body: { x: 0, y: 44, w: 438, h: 288 },
  legendTop: 332,
  legend: { slots: [{ x: 10, y: 10 }], height: 44 },
};

export function exportScene(): {
  model: SceneModel;
  paints: ScenePaints;
  legend: LegendEntry[];
  frame: ExportFrame;
} {
  return { model: MODEL, paints: PAINTS, legend: LEGEND, frame: FRAME };
}
