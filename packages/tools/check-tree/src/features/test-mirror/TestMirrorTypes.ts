export type TreeEntries = { files: string[]; folders: string[] };

export type MirrorScan = {
  source: string;
  mirror: string;
  sources: TreeEntries;
  platforms: readonly string[] | undefined;
};
