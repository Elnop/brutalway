import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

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
