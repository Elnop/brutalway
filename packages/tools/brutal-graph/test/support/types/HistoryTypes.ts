export type HistoryRepo = {
  root: string;
  git: (...args: string[]) => string;
  write: (files: Record<string, string>) => Promise<void>;
  move: (from: string, to: string) => Promise<void>;
  remove: () => Promise<void>;
};
