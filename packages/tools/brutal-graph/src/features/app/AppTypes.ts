import type { Graph, Role } from '#src/shared/graph-format/GraphTypes.ts';

export type FolderEntry = {
  files: number[];
  dirs: string[];
  totalFiles: number;
  totalDirs: number;
};

export type FolderIndex = { dirs: Map<string, FolderEntry>; dirOf: string[] };

export type ItemKey = string;

export type OpenDir = {
  kind: 'dir';
  key: ItemKey;
  path: string;
  open: true;
  children: StructNode[];
};

export type ExtGroup = {
  kind: 'ext';
  key: ItemKey;
  group: string;
  side: 'in' | 'out';
  isFile: boolean;
};

export type ExtNode = ExtGroup & { files: number[] };

export type StructNode =
  | { kind: 'file'; key: ItemKey; file: number }
  | OpenDir
  | { kind: 'dir'; key: ItemKey; path: string; open: false; files: number; dirs: number }
  | ExtNode;

export type Overrides = { expanded: ReadonlySet<string>; collapsed: ReadonlySet<string> };

export type Structure = {
  cwd: string;
  root: OpenDir;
  ext: ExtNode[];
  leafOf: Map<number, ItemKey>;
  leaves: number;
};

export type StructureScope = { cwd: string; overrides: Overrides; budget?: number };

export type BudgetWalk = {
  index: FolderIndex;
  overrides: Overrides;
  budget: number;
  open: Set<string>;
  leaves: number;
};

export type Crossing = { file: number; group: ExtGroup };

export type StructureDraft = {
  graph: Graph;
  index: FolderIndex;
  open: ReadonlySet<string>;
  leafOf: Map<number, ItemKey>;
};

export type VisibleEdge = { a: ItemKey; b: ItemKey; n: number };

export type Depth = 1 | 2 | 3 | 'all';

export type Focus = {
  lit: Set<ItemKey>;
  direct: Set<string>;
  chain: Set<string>;
  forward: number;
  backward: number;
};

export type Reached = {
  sources: ReadonlySet<ItemKey>;
  ahead: ReadonlyMap<ItemKey, number>;
  behind: ReadonlyMap<ItemKey, number>;
};

export type LevelWalk = {
  next: ReadonlyMap<ItemKey, ItemKey[]>;
  sources: ReadonlySet<ItemKey>;
  levels: Map<ItemKey, number>;
};

export type GraphEnds = {
  graph: Graph;
  structure: Structure;
  extFiles: ReadonlyMap<ItemKey, ReadonlySet<number>>;
};

export type Rect = { x: number; y: number; w: number; h: number };

export type Size = { w: number; h: number };

export type PlacedItem = {
  key: ItemKey;
  rect: Rect;
  depth: number;
  kind: StructNode['kind'];
  open: boolean;
  parent: ItemKey | null;
};

export type Scene = {
  items: PlacedItem[];
  byKey: Map<ItemKey, PlacedItem>;
  width: number;
  height: number;
};

export type View = { zoom: number; panX: number; panY: number };

export type Insets = { top: number; bottom: number; left: number; right: number };

export type Lineage = Map<ItemKey, { parent: ItemKey | null; depth: number }>;

export type BoxLayout = { w: number; h: number; slots: BoxSlot[] };

export type BoxSlot = { node: StructNode; x: number; y: number; size: Size; box: BoxLayout | null };

export type Column<T> = { items: T[]; h: number };

export type Arrangement = { slots: BoxSlot[]; width: number; height: number; miss: number };

export type BoxContent = {
  ranked: StructNode[][];
  sizes: Map<ItemKey, Size>;
  boxes: Map<ItemKey, BoxLayout>;
};

export type ViewState = {
  cwd: string;
  selected: ItemKey | null;
  depth: Depth;
  hideTests: boolean;
  hideInactive: boolean;
  expanded: Set<string>;
  collapsed: Set<string>;
  query: string;
  treeOpen: Set<string>;
  showTree: boolean;
  showInfo: boolean;
};

export type ViewAction =
  | { type: 'go'; cwd: string; select?: ItemKey }
  | { type: 'select'; key: ItemKey | null }
  | { type: 'enter'; key: ItemKey }
  | { type: 'expand'; path: string }
  | { type: 'collapse'; path: string }
  | { type: 'depth'; depth: Depth }
  | { type: 'toggleTests' }
  | { type: 'toggleInactive' }
  | { type: 'query'; text: string }
  | { type: 'toggleTreeDir'; path: string }
  | { type: 'revealFile'; file: number }
  | { type: 'panel'; side: 'tree' | 'info'; open: boolean };

export type TreeRow = {
  kind: 'dir' | 'file';
  path: string;
  file: number | null;
  depth: number;
  isCwd: boolean;
  isSelected: boolean;
  open: boolean;
};

export type MoveAction = Extract<
  ViewAction,
  { type: 'go' | 'enter' | 'expand' | 'collapse' | 'toggleTests' | 'revealFile' }
>;

export type TreeWalk = { graph: Graph; state: ViewState; index: FolderIndex; query: string };

export type InfoItem = { label: string; key: ItemKey | null; file: number | null };

export type InfoList = { label: string; items: InfoItem[] };

export type InfoModel = {
  title: string;
  subtitle: string;
  facts: Array<[string, string]>;
  lists: InfoList[];
  file: number | null;
};

export type InfoScope = {
  graph: Graph;
  structure: Structure;
  edges: VisibleEdge[];
  state: ViewState;
};

export type RoleLabels = Record<Role, string>;
