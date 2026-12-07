export type SourceProvider = {
  read: (path: string, revision?: string) => Promise<string | null>;
  openUrl: (path: string) => string | null;
  open?: (path: string) => void;
};
