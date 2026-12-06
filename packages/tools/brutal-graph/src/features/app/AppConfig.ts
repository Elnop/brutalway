import type { RoleLabels } from '#src/features/app/AppTypes.ts';

export const BUDGET = 60;
export const PAD = 40;
export const HGAP = 90;
export const RANK_GAP = 60;
export const COLUMN_GAP = 22;
export const VGAP = 12;
export const HEADER = 30;
export const BOX_TOP = 12;
export const BOX_PAD = 14;
export const SIZE = {
  file: { w: 210, h: 30 },
  dir: { w: 240, h: 58 },
  ext: { w: 240, h: 46 },
} as const;
export const ASPECT = 1.6;
export const TARGET_HEIGHTS = [1, 1.4, 2, 2.8, 4];
export const ASPECT_TOLERANCE = 0.05;
export const NAME_BASE_WIDTH = 56;
export const NAME_CHAR_WIDTH = 8.5;
export const EXT_COLUMN_HEIGHT = 240;
export const FIT_ZOOM = 1.2;
export const FIT_MIN_HEIGHT = 120;
export const FIT_PAD = 30;
export const FIT_INSETS = { top: 24, bottom: 152, left: 24, right: 24 };
export const ZOOM_RANGE: [number, number] = [0.05, 2.5];
export const WHEEL_SPEED = 0.0015;
export const WHEEL_COMMIT_MS = 120;
export const DRAG_THRESHOLD = 4;
export const DOT_STEP = 18;
export const DOT_MIN = 9;
export const BOX_FILLS = 4;
export const CARET_INSET = 32;
export const HEAD_LENGTH = 9;
export const HEAD_HALF = 5;
export const HEAD_CUT = 8;
export const DETOUR = 16;
export const MAX_EDGE_WIDTH = 5;
export const ROLE_LABELS: RoleLabels = {
  entry: 'entrée · page · route',
  component: 'composant',
  hook: 'hook',
  module: 'logique',
  types: 'types',
  config: 'config',
  style: 'styles',
  content: 'contenu',
  test: 'test',
};
