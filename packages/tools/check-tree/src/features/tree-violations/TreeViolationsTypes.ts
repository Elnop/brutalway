export type TreeOptions = {
  rootEntries?: boolean;
  platforms?: readonly string[] | undefined;
};

export type TreeScan = {
  categories: ReadonlySet<string>;
  platforms: readonly string[] | undefined;
};

export type FileGroup = {
  folder: string;
  include: readonly RegExp[];
  exclude: readonly RegExp[];
  appliesIn: 'outsideOwn' | 'components' | 'outsideComponentFolders';
};

export type FolderListing = {
  files: string[];
  folders: ReadonlySet<string>;
  baseOf: (fileName: string) => string;
};
