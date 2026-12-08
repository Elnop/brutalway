import type { FragmentRecord, LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type {
  CommitInfo,
  Comparison,
  ComparisonLoadOptions,
  ComparisonSource,
  Graph,
  GraphEdge,
  GraphExternal,
  GraphExternalEdge,
  GraphFile,
  Role,
} from '#src/shared/graph-format/GraphTypes.ts';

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

export type DepNode = {
  kind: 'dep';
  key: ItemKey;
  index: number;
  external: GraphExternal;
  files: number[];
};

export type StructNode =
  | { kind: 'file'; key: ItemKey; file: number }
  | OpenDir
  | { kind: 'dir'; key: ItemKey; path: string; open: false; files: number; dirs: number }
  | ExtNode
  | DepNode;

export type Overrides = { expanded: ReadonlySet<string>; collapsed: ReadonlySet<string> };

export type Structure = {
  cwd: string;
  root: OpenDir;
  ext: ExtNode[];
  deps: DepNode[];
  depByKey: ReadonlyMap<ItemKey, DepNode>;
  leafOf: Map<number, ItemKey>;
  leaves: number;
};

export type StructureScope = {
  cwd: string;
  overrides: Overrides;
  budget?: number;
  deps?: readonly string[];
};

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

export type VisibleEdge = {
  a: ItemKey;
  b: ItemKey;
  n: number;
  graphEdges: number[];
  depEdges?: number[];
};

export type Depth = 1 | 2 | 3 | 'all';

export type Focus = {
  lit: Set<ItemKey>;
  direct: Set<string>;
  chain: Set<string>;
  forward: number;
  backward: number;
  forwardCount: number;
  backwardCount: number;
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

export type Point = { x: number; y: number };

export type Styled = { style: { setProperty: (name: string, value: string) => void } };

export type LiveView = {
  view: View;
  timer: ReturnType<typeof setTimeout> | undefined;
  manual: boolean;
  setView: (view: View) => void;
  viewport: { current: Styled | null };
  stage: { current: Styled | null };
};

export type Insets = { top: number; bottom: number; left: number; right: number };

export type Lineage = Map<ItemKey, { parent: ItemKey | null; depth: number }>;

export type BoxLayout = { w: number; h: number; slots: BoxSlot[] };

export type BoxSlot = { node: StructNode; x: number; y: number; size: Size; box: BoxLayout | null };

export type Column<T> = { items: T[]; h: number };

export type Arrangement = { slots: BoxSlot[]; width: number; height: number; miss: number };

export type Zones = {
  left: Array<Column<ExtNode>>;
  right: Array<Column<ExtNode>>;
  deps: Array<Column<DepNode>>;
  height: number;
  tallest: number;
};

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
  exclusivePanels: boolean;
  showInfo: boolean;
  showSettings: boolean;
  frame: FitFrame | null;
  budget: number | null;
  layer: string | null;
  layerState: Record<string, string[]>;
  ext: string[];
  target: ItemKey | null;
  picking: boolean;
  pathIndex: number;
  previousFile: ItemKey | null;
  stepFocus: StepFocus | null;
};

export type ViewCodec<S> = {
  parse: (record: FragmentRecord, graph: Graph) => { state: S; ignored: string[] };
  serialize: (state: S, graph: Graph) => FragmentRecord;
};

export type FindingCodec<S> = ViewCodec<S> & {
  finding: (state: S, graph: Graph) => string;
};

export type RoutedState = { view: string } & UrlViewState;

export type WrittenLink = { routed: RoutedState; fragment: string };

export type LinkSync = {
  scope: LayerScope;
  link: LinkBinding | undefined;
  graph: Graph;
  state: ViewState;
  dispatch: (action: ViewAction) => void;
};

export type SyncMemory = {
  revision: number | null;
  last: WrittenLink | null;
  appliedOver: ViewState | null;
};

export type LinkTarget = {
  view: string;
  state: UrlViewState;
  graph: Graph;
  scope: LayerScope;
};

export type LinkWrite = { write: 'push' | 'replace' | null; written: WrittenLink };

export type Parsed<T> = { patch: T; ignored: string[] };

export type UrlViewState = Pick<
  ViewState,
  | 'cwd'
  | 'selected'
  | 'depth'
  | 'hideTests'
  | 'hideInactive'
  | 'expanded'
  | 'collapsed'
  | 'budget'
  | 'layer'
  | 'layerState'
  | 'ext'
  | 'target'
>;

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
  | { type: 'panel'; side: 'tree' | 'info'; open: boolean }
  | { type: 'settings'; open: boolean }
  | { type: 'stage'; frame: FitFrame }
  | { type: 'budget'; value: number | null }
  | { type: 'layer'; id: string | null }
  | { type: 'layerState'; key: string; values: string[]; clearSelection?: boolean }
  | { type: 'externals'; kinds: string[] }
  | { type: 'link'; state: UrlViewState }
  | { type: 'pick'; open: boolean }
  | { type: 'target'; file: number | null }
  | { type: 'pathStep'; step: 1 | -1 }
  | { type: 'pathReverse' }
  | { type: 'pathFromPrevious' }
  | { type: 'focusStep'; file: number };

export type InteractionAction = Exclude<
  ViewAction,
  { type: 'budget' | 'link' | 'layer' | 'layerState' | 'externals' | PathAction['type'] }
>;

export type FocusIntent =
  | { kind: 'select'; file: number }
  | { kind: 'folderView'; file: number }
  | { kind: 'clear' }
  | { kind: 'none' };

export type PathAction = Extract<
  ViewAction,
  { type: 'pick' | 'target' | 'pathStep' | 'pathReverse' | 'pathFromPrevious' | 'focusStep' }
>;

export type ShortestWalk = { depth: Map<number, number>; parents: Map<number, number[]> };

export type Parents = ReadonlyMap<number, number[]>;

export type ImportPaths = { paths: number[][]; reverse: boolean };

export type StepFocus = { file: number; count: number };

export type ShownScope = {
  focus: Focus | null;
  hideInactive: boolean;
  touchedKeys: ReadonlySet<ItemKey> | null;
  selected: ItemKey | null;
  layer: ActiveLayer | null;
  path: PathHighlight | null;
};

export type PathHighlight = { nodes: ReadonlySet<ItemKey>; edges: ReadonlySet<string> };

export type PathStep = { id: string; label: string; file: number };

export type PathPanel = {
  title: string;
  message: string | null;
  position: string | null;
  steps: PathStep[];
  actions: InfoAction[];
};

export type TreeRow = {
  kind: 'dir' | 'file';
  path: string;
  file: number | null;
  depth: number;
  isCwd: boolean;
  isSelected: boolean;
  open: boolean;
};

export type ChromeAction = Extract<
  ViewAction,
  { type: 'query' | 'toggleTreeDir' | 'panel' | 'settings' | 'stage' }
>;

export type MoveAction = Extract<
  ViewAction,
  { type: 'go' | 'enter' | 'expand' | 'collapse' | 'toggleTests' | 'revealFile' }
>;

export type TreeWalk = { graph: Graph; state: ViewState; index: FolderIndex; query: string };

export type InfoItem = { label: string; key: ItemKey | null; file: number | null };

export type ListLink = { label: string; href: string };

export type InfoList = { label: string; items: InfoItem[]; link?: ListLink };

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

export type SourceOpener = { kind: 'call'; open: () => void } | { kind: 'link'; url: string };

export type Drag = { x: number; y: number; from: View; moved: boolean; pointer: number };

export type Surface = {
  getBoundingClientRect: () => { left: number; top: number };
  setPointerCapture: (pointer: number) => void;
  style: {
    setProperty: (name: string, value: string) => void;
    removeProperty: (name: string) => void;
  };
};

export type PointerInput = {
  button: number;
  pointerId: number;
  pointerType: string;
  clientX: number;
  clientY: number;
  currentTarget: Surface;
};

export type Pinch = { distance: number; midpoint: Point; view: View };

export type PointerLive = LiveView & {
  drag: Drag | null;
  dragged: boolean;
  pointers: Map<number, Point>;
  pinch: Pinch | null;
};

export type EdgeTone = 'plain' | 'direct' | 'chain' | 'dim' | 'path';

export type SceneBox = {
  key: ItemKey;
  path: string;
  rect: Rect;
  fill: number;
  label: string;
  count: string;
  title: string;
  headTitle: string;
  root: boolean;
  selected: boolean;
  dim: boolean;
  match: boolean;
};

export type NodeDetails = Pick<
  SceneNode,
  'kind' | 'variant' | 'folder' | 'role' | 'title' | 'meta' | 'sub'
>;

export type SceneNode = {
  key: ItemKey;
  rect: Rect;
  kind: 'file' | 'dir' | 'ext' | 'dep';
  variant: string | null;
  folder: boolean;
  role: Role | null;
  label: string;
  title: string;
  meta: string;
  sub: string | null;
  decoration: NodeDecoration | null;
  badge: FolderBadge | null;
  selected: boolean;
  dim: boolean;
  match: boolean;
  onPath: boolean;
};

export type SceneCaret = {
  key: ItemKey;
  path: string;
  open: boolean;
  label: string;
  x: number;
  y: number;
  selected: boolean;
};

export type EdgeEnds = { from: Point; to: Point };

export type EdgeStroke = EdgeEnds & {
  edge: string;
  tone: EdgeTone;
  decoration: EdgeDecoration | null;
};

export type EdgeLines = { edges: EdgeStroke[] };

export type SceneModel = EdgeLines & {
  width: number;
  height: number;
  boxes: SceneBox[];
  nodes: SceneNode[];
  carets: SceneCaret[];
};

export type SceneInput = {
  graph: Graph;
  head: Graph;
  structure: Structure;
  edges: VisibleEdge[];
  focus: Focus | null;
  scene: Scene;
  selected: ItemKey | null;
  query: string;
  layer: ActiveLayer | null;
  path: PathHighlight | null;
};

export type SceneContext = SceneInput & {
  held: ReadonlySet<ItemKey> | null;
  matched: ReadonlySet<ItemKey>;
  degrees: { out: number[]; in: number[] };
  unknownCallers: ReadonlySet<number>;
};

export type SceneView = {
  structure: Structure;
  focus: Focus | null;
  scene: Scene;
  model: SceneModel;
  fit: Rect;
  focusPrunes: boolean;
};

export type SceneActions = {
  onSelect: (key: ItemKey | null) => void;
  onEnter: (key: ItemKey) => void;
  onExpand: (path: string) => void;
  onCollapse: (path: string) => void;
};

export type FitFrame = { size: Size; insets: Insets };

export type BudgetControl = { auto: boolean; value: number };

export type BudgetStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export type BudgetScope = { cwd: string; hideTests: boolean };

export type BudgetProbe = { graph: Graph; index: FolderIndex; cwd: string; frame: FitFrame };

export type FitSnapshot = FitFrame & { key: string };

export type DepthChoice = { depth: Depth; label: string; title: string; pressed: boolean };

export type DepthBar = { choices: DepthChoice[]; text: string };

export type Crumb = { path: string; label: string; current: boolean };

export type LegendEntry = { label: string; swatch: string };

export type TreeEntry = {
  key: string;
  label: string;
  title: string;
  indent: number;
  caret: string;
  expanded: boolean | null;
  swatch: string | null;
  tone: 'cwd' | 'selected' | 'plain';
  action: ViewAction;
};

export type InfoAction = { label: string; action: ViewAction; primary: boolean };

export type PanelItem = { id: string; label: string; swatch: string; action: ViewAction };

export type PanelList = { label: string; empty: string; items: PanelItem[]; link?: ListLink };

export type Ghosts = {
  files: GraphFile[];
  edges: GraphEdge[];
  externals: GraphExternal[];
  externalEdges: GraphExternalEdge[];
};

export type ChangesOverlay = {
  layer: LayerDeclaration;
  ghosts: Ghosts;
  touchedKeys: ReadonlySet<ItemKey>;
};

export type LayerScope = { view: string; layers: LayerDeclaration[]; overlay?: ChangesOverlay };

export type ActiveLayer = { layer: LayerDeclaration; context: LayerContext };

export type LayerHost = {
  scope: LayerScope;
  active: ActiveLayer | null;
  composed: ActiveLayer | null;
};

export type LayerChoice = { id: string | null; label: string; hint: string; checked: boolean };

export type LayerControl = {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  action: ViewAction;
  type?: 'checkbox' | 'radio';
  group?: string;
};

export type LayerControlGroup = { label: string; controls: LayerControl[] };

export type LayerPickerModel = {
  label: string;
  choices: LayerChoice[];
  controls: LayerControl[];
  groups: LayerControlGroup[];
};

export type ChromeShell = { title: string; layers: LayerHost };

export type AppInput = {
  graph: Graph;
  title: string;
  scope: LayerScope;
  link?: LinkBinding;
  exportContext?: string;
};

export type HeaderModel = { stats: string; figures: HeaderFigure[] };

export type ExternalFilter = {
  kind: string;
  label: string;
  hint: string;
  checked: boolean;
  action: ViewAction;
};

export type ExternalsControl = {
  label: string;
  hint: string;
  checked: boolean;
  action: ViewAction;
  filters: ExternalFilter[];
};

export type InactiveText = { label: string; hint: string };

export type SettingsModel = {
  open: boolean;
  hideInactive: boolean;
  inactiveText: InactiveText;
  hideTests: boolean;
  externals: ExternalsControl;
};

export type TrailModel = { crumbs: Crumb[] };

export type TreeModel = {
  label: string;
  query: string;
  entries: TreeEntry[];
  emptyText: string | null;
};

export type SourceFile = { path: string; content: string | null };

export type UseLocation = { text: string };

export type ExternalUse = { key: ItemKey; label: string; kind: string; locations: UseLocation[] };

export type UseSection = { label: string; empty: string; uses: ExternalUse[] };

export type InfoPanelModel = {
  kind: string;
  title: string;
  facts: Array<[string, string]>;
  actions: InfoAction[];
  path: PathPanel | null;
  lists: PanelList[];
  uses: UseSection[];
  source: SourceFile | null;
};

export type AppChrome = {
  header: HeaderModel;
  settings: SettingsModel;
  trail: TrailModel;
  tree: TreeModel;
  info: InfoPanelModel;
  depth: DepthBar | null;
  budget: BudgetControl;
  legend: LegendEntry[];
  layers: LayerPickerModel | null;
};

export type PanZoomControls = {
  zoomBy: (factor: number) => void;
  fitTo: (target: Rect) => void;
};

export type ZoomState = {
  percent: string;
  refocus: boolean;
  controls: PanZoomControls;
  focus: Rect;
  whole: Rect;
};

export type Decoration = { className: string; intensity?: number };

export type NodeDecoration = Decoration;

export type EdgeDecoration = Decoration & { text?: string };

export type FolderBadge = Decoration & { text?: string };

export type HeaderFigure = {
  label: string;
  value: string;
  neutral?: boolean;
  hint?: string;
  href?: string;
  action?: ViewAction;
};

export type CycleIndex = { groups: number[][]; groupOf: ReadonlyMap<number, number> };

export type DetailsSection = { label: string; items: InfoItem[]; link?: ListLink };

export type HotMeasure = 'in' | 'out' | 'both';

export type HotEntry = { sortLabel: string; value: number; item: InfoItem };

export type HotCoupling = { label: string | null; value: number };

export type HotValues = {
  max: number;
  nodes: ReadonlyMap<ItemKey, number>;
  folderKeys: ReadonlySet<ItemKey>;
  couplingMax: number;
  couplings: ReadonlyMap<string, HotCoupling>;
  ranking: HotEntry[];
};

export type LayerContext = {
  view: string;
  graph: Graph;
  state: UrlViewState;
  structure: () => Structure;
  shown: () => Structure;
  layerState: Record<string, string[]>;
  select: (key: ItemKey | null) => void;
  dispatch: (action: ViewAction) => void;
};

export type LayerOptions = {
  parse: (record: FragmentRecord) => { state: Record<string, string[]>; ignored: string[] };
  serialize: (state: Record<string, string[]>) => FragmentRecord;
};

export type LayerDeclaration = {
  id: string;
  name: string;
  description: string;
  views: string[];
  nodeDecoration?: (context: LayerContext, key: ItemKey) => NodeDecoration | null;
  edgeDecoration?: (context: LayerContext, edge: VisibleEdge) => EdgeDecoration | null;
  folderBadge?: (context: LayerContext, key: ItemKey) => FolderBadge | null;
  legend?: (context: LayerContext) => LegendEntry[];
  details?: (context: LayerContext) => DetailsSection[];
  header?: (context: LayerContext) => HeaderFigure[];
  filter?: (context: LayerContext) => ((file: number) => boolean) | null;
  controls?: (context: LayerContext) => LayerControl[];
  options?: LayerOptions;
};

export type ChangesIndex = {
  addedFiles: ReadonlySet<number>;
  removedFiles: ReadonlySet<number>;
  changedFiles: ReadonlySet<number>;
  touched: ReadonlySet<number>;
  addedEdges: ReadonlySet<number>;
  removedEdges: ReadonlySet<number>;
  newCycles: number[][];
  newCycleEdges: ReadonlySet<number>;
  externalFiles: number[];
  removedDepEdges: ReadonlySet<number>;
  removedDeps: ReadonlySet<string>;
};

export type ChangesModel = {
  graph: Graph;
  drawn: Graph;
  ghosts: Ghosts;
  comparison: Comparison;
  index: ChangesIndex;
};

export type Opening = { expanded: string[]; collapsed: string[] };

export type ComparisonOutcome = { model: ChangesModel } | { error: string };

export type FilePositions = ReadonlyMap<string, number>;

export type ChangeFigure = { label: string; hint: string; value: number; files: number[] };

export type ComparisonCapabilities = {
  loadComparison: (
    source: ComparisonSource,
    options?: ComparisonLoadOptions,
  ) => Promise<Comparison>;
  listCommits?: (from?: string) => Promise<CommitInfo[]>;
  readSource?: (revision: string, path: string) => Promise<string | null>;
};

export type ExportFormat = 'svg' | 'png';

export type ExportFraming = 'view' | 'all';

export type ExportAction = 'download' | 'copy';

export type ExportRequest = { format: ExportFormat; framing: ExportFraming; action: ExportAction };

export type ExportStatus = { kind: 'idle' | 'busy' | 'done' | 'failed'; message: string };

export type ShadowPaint = { dx: number; dy: number; color: string };

export type BoxPaint = {
  fill: string | null;
  gradient: [string, string] | null;
  stroke: string | null;
  strokeWidth: number;
  dash: string | null;
  opacity: number;
  shadow: ShadowPaint | null;
};

export type TextStyle = {
  fill: string;
  size: number;
  weight: string;
  family: string;
  opacity: number;
};

export type TextPaint = TextStyle & { text: string; dx: number; dy: number };

export type PartPaint = BoxPaint & { dx: number; dy: number; w: number; h: number };

export type IconPaint = { dx: number; dy: number; color: string };

export type ElementPaint = {
  box: BoxPaint;
  w: number;
  h: number;
  parts: PartPaint[];
  texts: TextPaint[];
  icon: IconPaint | null;
};

export type CountPaint = TextStyle & { halo: string; haloWidth: number };

export type EdgePaint = {
  stroke: string;
  width: number;
  dash: string | null;
  opacity: number;
  count: CountPaint | null;
};

export type LegendPaint = {
  frame: BoxPaint;
  label: TextStyle;
  labelWidths: number[];
  swatches: Array<ElementPaint | null>;
};

export type ThemePaint = {
  canvas: string;
  chrome: string;
  rule: string;
  ink: string;
  sansFamily: string;
};

export type ScenePaints = {
  boxes: ElementPaint[];
  heads: ElementPaint[];
  nodes: ElementPaint[];
  carets: ElementPaint[];
  edges: EdgePaint[];
  legend: LegendPaint;
  theme: ThemePaint;
};

export type PaintDom<E> = {
  all: (root: E, selector: string) => E[];
  style: (element: E, property: string) => string;
  box: (element: E) => Rect;
  textBox: (element: E) => Rect;
  layoutWidth: (element: E) => number;
  clipWidth: (element: E) => number;
  clipHeight: (element: E) => number;
  text: (element: E) => string;
  color: (css: string) => string;
  tag: (element: E) => string;
  attribute: (element: E, name: string) => string | null;
  children: (element: E) => E[];
};

export type ExportSource<E> = {
  section: E;
  viewport: Size;
  model: SceneModel;
  view: View;
  legend: LegendEntry[];
};

export type LegendMeasure = { labelWidth: number; swatchWidth: number };

export type LegendSlot = { x: number; y: number };

export type LegendLayout = { slots: LegendSlot[]; height: number };

export type ExportFrame = {
  scale: number;
  window: Rect;
  width: number;
  height: number;
  body: Rect;
  legendTop: number;
  legend: LegendLayout;
};

export type PngSize =
  { fits: true; width: number; height: number } | { fits: false; message: string };

export type SvgDefs = { gradients: Map<string, string>; arrows: Map<string, string> };

export type SvgAttributes = Record<string, string | number | null | undefined>;

export type ElementFrame<E> = {
  dom: PaintDom<E>;
  element: E;
  scale: number;
  left: number;
  top: number;
};

export type SvgInput = {
  title: string;
  model: SceneModel;
  paints: ScenePaints;
  frame: ExportFrame;
  legend: LegendEntry[];
};

export type DocumentInput = {
  title: string;
  theme: ThemePaint;
  legend: { entries: LegendEntry[]; paint: LegendPaint };
  frame: ExportFrame;
  scene: (defs: SvgDefs) => string;
};

export type ExportDocument = {
  title: string;
  frame: ExportFrame;
  svg: string;
};

export type ExportNaming = { project: string; view: string; cwd: string; context?: string };

export type ExportInput<E> = {
  source: ExportSource<E>;
  framing: ExportFraming;
  crumbs: Crumb[];
  context?: string;
};

export type ExportDelivery = {
  downloadBlob: (blob: Blob, fileName: string) => void;
  renderPng: (svg: string, size: Extract<PngSize, { fits: true }>) => Promise<Blob>;
  copyPng: (blob: Blob) => Promise<void>;
};

export type ExportEnvironment<E> = { dom: PaintDom<E>; delivery: ExportDelivery };

export type ExportContent = {
  model: SceneModel;
  legend: LegendEntry[];
  crumbs: Crumb[];
  naming: ExportNaming;
  context?: string;
};

export type DrawingContent = { title: string; naming: ExportNaming; legend: LegendEntry[] };

export type ExportState = {
  open: boolean;
  format: ExportFormat;
  framing: ExportFraming;
  status: ExportStatus;
};

export type ExportEvent =
  | { type: 'toggle' }
  | { type: 'close' }
  | { type: 'format'; format: ExportFormat }
  | { type: 'framing'; framing: ExportFraming }
  | { type: 'status'; status: ExportStatus };

export type ExportJob<E> = {
  env: ExportEnvironment<E>;
  root: E | null;
  content: ExportContent | DrawingContent;
  dispatch: (event: ExportEvent) => void;
};

export type RingEdge = {
  from: number;
  to: number;
  style: 'solid' | 'dashed' | 'dotted';
  label: 'type' | null;
};

export type RingNode = { file: number; x: number; y: number; named: boolean };

export type RingLine = Omit<RingEdge, 'label'> & {
  points: [number, number][];
  arrow: [number, number][];
  chord: boolean;
  label: { x: number; y: number } | null;
};

export type RingDrawing = { nodes: RingNode[]; lines: RingLine[]; width: number; height: number };

export type CyclesState = { anchor: number | null; selected: number | null; showTests: boolean };

export type CyclesRow = { label: string; size: number; first: number };

export type CyclesModel = {
  cycles: number[][];
  index: number;
  position: string;
  rows: CyclesRow[];
  hiddenWithTests: number;
  drawing: RingDrawing | null;
};

export type CyclesEvent =
  | { type: 'pick'; cycle: number }
  | { type: 'step'; by: 1 | -1 }
  | { type: 'select'; file: number | null }
  | { type: 'tests'; show: boolean };

export type CodecMemory = { revision: number | null; fragment: string | null };

export type CodecInput<S> = {
  codec: FindingCodec<S>;
  graph: Graph;
  link: LinkBinding;
  state: S;
};

export type CodecStep<S> = {
  memory: CodecMemory;
  apply: S | null;
  write: { mode: 'push' | 'replace'; fragment: string } | null;
  ignored: { items: string[]; cleaned: string } | null;
};

export type FindingKey = 'previous' | 'next' | 'clear';

export type FindingEvent = { type: 'step'; by: 1 | -1 } | { type: 'select'; file: number | null };

export type SteppingBinding = {
  model: { position: string };
  dispatch: (event: FindingEvent) => void;
};

export type SelectionBinding = { state: { selected: number | null; showTests: boolean } };

export type FindingKeyHandlers = Record<FindingKey, () => void>;

export type FindingRow = { position: string; label: string; note?: string; value: string };

export type RingText = {
  anchor: 'start' | 'middle' | 'end';
  x: number;
  nameY: number;
  folderY: number;
};

export type PathParts = { name: string; folder: string | null };

export type FocusOutcome<E> = { event: E } | { jump: string } | null;

export type CyclesBinding = {
  state: CyclesState;
  model: CyclesModel;
  dispatch: (event: CyclesEvent) => void;
};

export type CyclesActions = {
  onInfo: (action: ViewAction) => void;
  onHeader: (action: ViewAction) => void;
  onJump: (() => void) | null;
};

export type RingFrame = {
  showFolders: boolean;
  viewBox: string;
  style: { minWidth: number; minHeight: number; maxWidth: number; maxHeight: number };
};

export type FocusTarget = { graph: Graph; link: LinkBinding };

export type HotRow = { file: number; value: number };

export type Neighbour = { file: number; typeOnly: boolean };

export type HotNeighbours = { importers: Neighbour[]; imports: Neighbour[] };

export type SideBox =
  | { kind: 'file'; file: number; typeOnly: boolean }
  | {
      kind: 'group';
      key: string;
      label: string;
      count: number;
      typeOnly: number;
      openable: boolean;
      members: number[];
      excludes: string[];
    }
  | { kind: 'open'; key: string; label: string; children: SideBox[] };

export type HotGroup = {
  key: string;
  label: string;
  count: number;
  typeOnly: number;
  files: Neighbour[];
  parts: HotGroup[];
  openable: boolean;
};

export type HotBox = {
  side: 'in' | 'out';
  box: SideBox;
  x: number;
  y: number;
  w: number;
  h: number;
  stroke: number;
};

export type HotDrawing = {
  centre: { x: number; y: number; w: number; h: number };
  boxes: HotBox[];
  width: number;
  height: number;
};

export type HotState = {
  file: number | null;
  measure: HotMeasure;
  by: string[];
  imp: string[];
  selected: number | null;
  showTests: boolean;
};

export type HotModel = {
  rows: HotRow[];
  index: number;
  position: string;
  centre: number | null;
  left: SideBox[];
  right: SideBox[];
  drawing: HotDrawing | null;
};

export type HotEvent =
  | { type: 'pick'; file: number }
  | { type: 'step'; by: 1 | -1 }
  | { type: 'measure'; measure: HotMeasure }
  | { type: 'open'; side: 'in' | 'out'; key: string }
  | { type: 'close'; side: 'in' | 'out'; key: string }
  | { type: 'select'; file: number | null }
  | { type: 'tests'; show: boolean };

export type HotBinding = {
  state: HotState;
  model: HotModel;
  dispatch: (event: HotEvent) => void;
};

export type HotActions = {
  onInfo: (action: ViewAction) => void;
  onHeader: (action: ViewAction) => void;
  onJump: (() => void) | null;
};

export type HotChoice = {
  showTests: boolean;
  measure: HotMeasure;
  file: number | null;
  centre: number | null;
  ignored: string[];
};

export type HotSides = { by: string[]; imp: string[]; ignored: string[] };

export type HotColumnHandlers = {
  onSelect: (file: number) => void;
  onOpen: (side: 'in' | 'out', key: string) => void;
  onClose: (side: 'in' | 'out', key: string) => void;
};

export type HotFrame = {
  viewBox: string;
  style: { minWidth: number; minHeight: number; maxWidth: number; maxHeight: number };
};

export type FileSideBox = Extract<SideBox, { kind: 'file' }>;

export type GroupSideBox = Extract<SideBox, { kind: 'group' }>;

export type OpenSideBox = Extract<SideBox, { kind: 'open' }>;

export type HotCaption = { text: string; x: number };

export type HotView = {
  graph: Graph;
  selected: number | null;
  handlers: HotColumnHandlers;
};

export type HotPaging = { visible: number; onMore: () => void };

export type HotWidths = { left: number; right: number };
