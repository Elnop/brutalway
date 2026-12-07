export type SourceProvider = {
  read: (path: string) => Promise<string | null>;
  openUrl: (path: string) => string | null;
  open?: (path: string) => void;
};
