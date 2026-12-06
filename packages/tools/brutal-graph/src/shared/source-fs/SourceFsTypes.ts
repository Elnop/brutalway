export type SourceFs = {
  root: string;
  paths: string[];
  read: (path: string) => Promise<string | null>;
};
