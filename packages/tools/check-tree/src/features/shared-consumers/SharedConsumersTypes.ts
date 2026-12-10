export type ImportedModule = {
  source: string;
  imports: readonly string[];
  runtimeImports: readonly string[];
};

export type SharedFeature = { owner: string; folder: string };

export type CheckedPaths = { root: string; shown: (path: string) => string };
